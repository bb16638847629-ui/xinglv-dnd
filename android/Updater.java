package local.xinglv.sheet;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.*;
import android.net.Uri;
import android.provider.Settings;
import android.webkit.WebView;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import javax.net.ssl.HttpsURLConnection;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.concurrent.*;

final class Updater {
    private final Activity activity;
    private final WebView web;
    private final ExecutorService worker=Executors.newSingleThreadExecutor();
    private volatile HttpsURLConnection connection;
    private boolean busy;
    private volatile Release latest;
    private volatile boolean verified;
    private String repo;

    Updater(Activity a, WebView w){activity=a;web=w;}
    void close(){
        worker.shutdownNow();
        HttpsURLConnection c=connection;
        if(c!=null)new Thread(c::disconnect).start();
    }
    static final class Release {
        final String name,sha,notes;
        final int code,bytes;
        Release(JSONObject j) throws Exception {
            name=j.getString("version");code=j.getInt("versionCode");
            sha=j.getString("sha256");bytes=j.getInt("bytes");
            String body=j.optString("notes","");
            notes=body.substring(0,Math.min(1500,body.length()));
            if(!name.matches("[0-9]+\\.[0-9]+\\.[0-9]+")||!sha.matches("[0-9a-f]{64}")||
                bytes<1||bytes>150*1024*1024||code<1)throw new IOException("invalid metadata");
        }
    }
    void handle(String action){
        if(busy)return;
        if("install".equals(action)&&verified){
            try{
                if(!UpdateProvider.file(activity).isFile()){
                    verified=false;send("error","安装包已被清理，请重新检查。",0);return;
                }
                if(!activity.getPackageManager().canRequestPackageInstalls()){
                    activity.startActivity(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:"+activity.getPackageName())));
                    send("ready","允许行旅安装应用后，返回并再次点安装。",100);return;
                }
                activity.startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateProvider.URI,UpdateProvider.TYPE)
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
            }catch(Exception e){send("ready","无法打开安装器，请检查系统安装权限。",100);}
            return;
        }
        if(action.startsWith("bind:")){
            String input=action.substring(5);
            if(!validRepo(input)){send("unbound","请输入 GitHub 仓库名，例如 用户名/xinglv-dnd。",0);return;}
            activity.getSharedPreferences("releases",0).edit().putString("repo",input).apply();
            action="check";
        }
        boolean check="check".equals(action);
        if(!check&&(!"download".equals(action)||latest==null))return;
        busy=true;
        verified=false;
        if(check)latest=null;
        send(check?"checking":"loading","",0);
        worker.execute(()->{
            try{
                if(check)checkRelease();else download(latest);
            }catch(Exception e){
                if(check&&activity.getSharedPreferences("releases",0).contains("repo")){
                    send("unbound","未找到发布文件，请核对仓库名和网络。",0);return;
                }
                send("error",check?"无法读取 GitHub 版本信息，请检查网络后重试。":
                     "下载中断或安装包校验失败，未安装。请重新检查更新。",0);
            }finally{activity.runOnUiThread(()->busy=false);}
        });
    }

    private void send(String state,String message,int progress){
        if(worker.isShutdown())return;
        Release r=latest;
        try{
            JSONObject result=new JSONObject().put("state",state).put("message",message).put("progress",progress);
            if(r!=null)result.put("version",r.name).put("notes",r.notes).put("bytes",r.bytes);
            String script="onUpdate("+result.toString()+")";
            activity.runOnUiThread(()->{if(!activity.isDestroyed())web.evaluateJavascript(script,null);});
        }catch(Exception ignored){}
    }

    private boolean validRepo(String value){
        return value!=null&&value.matches("[A-Za-z0-9-]{1,39}/[A-Za-z0-9_-]{1,100}");
    }
    private void checkRelease() throws Exception {
        try(BufferedReader in=new BufferedReader(new InputStreamReader(activity.getAssets().open("repository.txt"),"UTF-8"))){
            repo=in.readLine();
        }
        if(!validRepo(repo)){
            repo=activity.getSharedPreferences("releases",0).getString("repo","");
            if(!validRepo(repo)){send("unbound","此本地构建尚未绑定发布仓库。",0);return;}
        }
        ByteArrayOutputStream raw=new ByteArrayOutputStream();
        fetch("latest/download/update.json",raw,32768,false);
        Release r=new Release(new JSONObject(raw.toString("UTF-8")));
        PackageInfo here=installed();
        if(here.versionCode>=r.code){send("current","",0);return;}
        latest=r;
        send("available","",0);
    }

    private PackageInfo installed() throws Exception {
        return activity.getPackageManager().getPackageInfo(activity.getPackageName(),PackageManager.GET_SIGNATURES);
    }

    private void download(Release r) throws Exception {
        File temp=File.createTempFile("xinglv-", ".apk",activity.getCacheDir());
        try{
            MessageDigest digest=MessageDigest.getInstance("SHA-256");
            try(OutputStream out=new java.security.DigestOutputStream(new FileOutputStream(temp),digest)){
                fetch("download/v"+r.name+"/Xinglv.apk",out,r.bytes,true);
            }
            StringBuilder hash=new StringBuilder();
            for(byte b:digest.digest())hash.append(String.format(java.util.Locale.ROOT,"%02x",b&255));
            if(temp.length()!=r.bytes||!r.sha.equals(hash.toString()))throw new IOException();
            send("verifying","",100);
            PackageInfo target=activity.getPackageManager().getPackageArchiveInfo(temp.getPath(),PackageManager.GET_SIGNATURES);
            PackageInfo here=installed();
            if(target==null||!here.packageName.equals(target.packageName)||target.versionCode<=here.versionCode||
               target.versionCode!=r.code||!r.name.equals(target.versionName)||target.signatures==null||
               target.signatures.length==0||!Arrays.equals(here.signatures,target.signatures))throw new IOException();
            if(!temp.renameTo(UpdateProvider.file(activity)))throw new IOException();
            verified=true;
            send("ready","已核对文件、包名和应用签名。",100);
        }finally{temp.delete();}
    }

    private void fetch(String path,OutputStream out,int limit,boolean progress) throws Exception {
        URL url=new URL("https://github.com/"+repo+"/releases/"+path);
        for(int hop=0;hop<6;hop++){
            String host=url.getHost();
            if(!url.getProtocol().equals("https")||url.getUserInfo()!=null||url.getPort()!=-1||
               !(host.equals("github.com")||host.equals("release-assets.githubusercontent.com")||
                 host.equals("objects.githubusercontent.com")))throw new IOException();
            HttpsURLConnection http=(HttpsURLConnection)url.openConnection();
            connection=http;
            try{
                http.setUseCaches(false);http.setConnectTimeout(12000);http.setReadTimeout(25000);
                http.setInstanceFollowRedirects(false);http.setRequestProperty("User-Agent","Xinglv-Android");
                int code=http.getResponseCode();
                if(code>=300&&code<400){url=new URL(url,http.getHeaderField("Location"));continue;}
                if(code!=200||http.getContentLengthLong()>limit)throw new IOException();
                try(InputStream in=http.getInputStream()){
                    byte[] buf=new byte[32768];
                    int total=0,n,last=0;
                    while((n=in.read(buf))!=-1){
                        if(worker.isShutdown()||(total+=n)>limit)throw new IOException();
                        out.write(buf,0,n);
                        int percent=(int)(total*100L/limit);
                        if(progress&&percent>=last+2){last=percent;send("loading","",percent);}
                    }
                }
                return;
            }finally{http.disconnect();connection=null;}
        }
        throw new IOException();
    }
}
