package local.xinglv.sheet;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;

public final class Main extends Activity {
    static final String ROOT="https://appassets.androidplatform.net/";
    static final String HOME=ROOT+"index.html";
    private WebView web;
    private Updater updater;
    private String pending;
    @Override public void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(0xff111316);
        getWindow().setNavigationBarColor(0xff111316);
        web=new WebView(this);
        web.setBackgroundColor(0xff111316);
        WebSettings settings=web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setTextZoom(100);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest r){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView w,WebResourceRequest r) {
                String url=r.getUrl().toString();
                // Only serve packaged assets from the application origin.
                if(url.startsWith(ROOT)){
                    String name=url.substring(ROOT.length());
                    String type=name.equals("index.html")?"text/html":
                        name.equals("handbook.woff2")?"font/woff2":
                        name.matches("[a-z]+[.]png")?"image/png":null;
                    if(type!=null)try {
                        return new WebResourceResponse(type,name.equals("index.html")?"UTF-8":null,getAssets().open(name));
                    } catch(IOException ignored){}
                }
                return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
            }
        });
        updater=new Updater(this,web);
        web.addJavascriptInterface(new Files(),"Travel");
        setContentView(web);
        web.loadUrl(HOME);
    }
    public final class Files {
        @JavascriptInterface public void update(String action){
            runOnUiThread(()->{if(!isDestroyed())updater.handle(action);});
        }
        @JavascriptInterface public void openRule(String url){
            if(url==null || url.length()>4000 || !url.startsWith("https://5echm.kagangtuya.top/topics/"))return;
            Uri target=Uri.parse(url);
            if(!"5echm.kagangtuya.top".equals(target.getHost()) || target.getQuery()!=null ||
                    target.getPath()==null || !target.getPath().startsWith("/topics/") ||
                    target.getPathSegments().contains("..") || !target.getPath().endsWith(".htm"))return;
            runOnUiThread(()->{
                if(isDestroyed())return;
                try{startActivity(new Intent(Intent.ACTION_VIEW,target).addCategory(Intent.CATEGORY_BROWSABLE));}
                catch(Exception e){note("无法打开规则页，请检查浏览器");}
            });
        }
        @JavascriptInterface public void openCard(){
            runOnUiThread(()->{
                try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),1);}
                catch(Exception e){note("无法打开系统文件选择器");}
            });
        }
        @JavascriptInterface public void saveFile(String name,String data){
            runOnUiThread(()->{
                if(pending!=null)return;
                pending=data;
                Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,name);
                try{startActivityForResult(save,2);}catch(Exception e){pending=null;note("无法选择保存位置");}
            });
        }
    }
    private void note(String text){Toast.makeText(this,text,Toast.LENGTH_SHORT).show();}
    @Override protected void onActivityResult(int req,int result,Intent data){
        super.onActivityResult(req,result,data);
        Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        if(req==1&&uri!=null&&"content".equals(uri.getScheme())){
            new Thread(()->{
                try(InputStream in=getContentResolver().openInputStream(uri)){
                    ByteArrayOutputStream bytes=new ByteArrayOutputStream();
                    byte[] buf=new byte[8192];
                    int n;
                    while((n=in.read(buf))!=-1){
                        if(bytes.size()+n>2000000)throw new IOException();
                        bytes.write(buf,0,n);
                    }
                    String value=org.json.JSONObject.quote(bytes.toString("UTF-8"));
                    runOnUiThread(()->{if(!isDestroyed())web.evaluateJavascript("importCard("+value+")",null);});
                }catch(Exception e){runOnUiThread(()->note("请打开 2 MB 以内的角色卡 JSON 文件"));}
            }).start();
        }
        if(req==2&&pending!=null){
            String s=pending;pending=null;
            if(uri==null)return;
            try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                out.write(s.getBytes(StandardCharsets.UTF_8));
                note("已导出角色卡");
            }catch(Exception e){note("导出失败，请换一个文件夹重试");}
        }
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("typeof back==='function' && back()",s->{if(!"true".equals(s))moveTaskToBack(true);});
    }
    @Override protected void onDestroy(){updater.close();web.destroy();super.onDestroy();}
}
