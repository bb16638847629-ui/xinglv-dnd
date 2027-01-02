package local.xinglv.sheet;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.zip.Inflater;
import android.util.Base64;

public final class Main extends Activity {
    static final String ROOT="https://appassets.androidplatform.net/";
    static final String HOME=ROOT+"index.html";
    private WebView web;
    private Updater updater;
    private static final int LIMIT=32*1024*1024, CHUNK=98304;
    private static final String EXCEL="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    private volatile byte[] incoming,pending;
    private final Files bridge=new Files();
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
        web.addJavascriptInterface(bridge,"Travel");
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
                    target.getPathSegments().contains("..") || !target.getPath().matches(".*[.]html?"))return;
            runOnUiThread(()->{
                if(isDestroyed())return;
                try{startActivity(new Intent(Intent.ACTION_VIEW,target).addCategory(Intent.CATEGORY_BROWSABLE));}
                catch(Exception e){note("无法打开规则页，请检查浏览器");}
            });
        }
        private byte[] buffer;
        private int written;
        private byte[] inflateIn,inflateOut;
        private int inflatePos;
        @JavascriptInterface public void openCard(){choose(false);}
        @JavascriptInterface public void openPicture(){choose(true);}
        private void choose(boolean photo){
            runOnUiThread(()->{
                if(isDestroyed())return;
                Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(photo?"image/*":"*/*");
                try{startActivityForResult(intent,photo?3:1);}
                catch(Exception e){receive(photo,null,-1);}
            });
        }
        @JavascriptInterface public String readChunk(int start){return slice(incoming,start);}
        @JavascriptInterface public void clearInput(){incoming=null;}
        @JavascriptInterface public boolean startSave(int size){
            if(size<1||size>LIMIT||pending!=null)return false;
            written=0;
            buffer=new byte[size];
            return true;
        }
        @JavascriptInterface public boolean saveChunk(String encoded){
            int n=append(buffer,written,encoded);
            if(n<=0){buffer=null;return false;}
            written+=n;
            return true;
        }
        @JavascriptInterface public boolean finishSave(String name){
            if(buffer==null||written!=buffer.length||name==null||name.length()>160||pending!=null||
                    !(name.endsWith(".json")||name.endsWith(".xlsx")))return false;
            final String title=name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]","_");
            pending=buffer;
            buffer=null;
            runOnUiThread(()->{
                if(isDestroyed())return;
                Intent save=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(title.endsWith(".xlsx")?EXCEL:"application/json").putExtra(Intent.EXTRA_TITLE,title);
                try{startActivityForResult(save,2);}
                catch(Exception e){pending=null;note("无法选择保存位置");}
            });
            return true;
        }
        // Older Android System WebView versions may lack deflate-raw streams.
        @JavascriptInterface public boolean startInflate(int input,int output){
            if(input<1||input>LIMIT||output<0||output>LIMIT)return false;
            inflateIn=new byte[input];inflateOut=new byte[output];inflatePos=0;
            return true;
        }
        @JavascriptInterface public boolean inflateChunk(String data){
            int n=append(inflateIn,inflatePos,data);
            if(n<=0)return false;
            inflatePos+=n;return true;
        }
        @JavascriptInterface public boolean finishInflate(){
            if(inflateIn==null||inflateOut==null||inflatePos!=inflateIn.length)return false;
            Inflater z=new Inflater(true);
            try{
                z.setInput(inflateIn);
                int count=0;
                while(count<inflateOut.length){
                    int n=z.inflate(inflateOut,count,inflateOut.length-count);
                    if(n==0)return false;
                    count+=n;
                }
                return z.inflate(new byte[1])==0&&z.finished();
            }catch(Exception e){return false;}finally{z.end();inflateIn=null;}
        }
        @JavascriptInterface public String getInflated(int start){return slice(inflateOut,start);}
        @JavascriptInterface public void clearInflate(){inflateIn=inflateOut=null;}
    }
    private static int append(byte[] target,int offset,String data){
        if(target==null||data==null||data.length()>CHUNK*4/3)return -1;
        try{
            byte[] b=Base64.decode(data,Base64.NO_WRAP);
            if(b.length+offset>target.length)return -1;
            System.arraycopy(b,0,target,offset,b.length);
            return b.length;
        }catch(IllegalArgumentException e){return -1;}
    }
    private static String slice(byte[] value,int start){
        if(value==null||start<0||start>=value.length)return "";
        return Base64.encodeToString(value,start,Math.min(CHUNK,value.length-start),Base64.NO_WRAP);
    }
    private void note(String text){Toast.makeText(this,text,Toast.LENGTH_SHORT).show();}
    private void receive(boolean photo,byte[] bytes,int n){
        runOnUiThread(()->{
            if(isDestroyed())return;
            incoming=bytes;
            web.evaluateJavascript("window.xinglvIncoming('"+(photo?"image":"card")+"',"+n+")",null);
        });
    }
    private void readDocument(boolean photo,Uri uri){
        try(InputStream in=getContentResolver().openInputStream(uri)){
            if(in==null)throw new IOException();
            ByteArrayOutputStream bytes=new ByteArrayOutputStream();
            byte[] buf=new byte[32768];
            int n;
            while((n=in.read(buf))!=-1){
                if(bytes.size()+n>LIMIT){receive(photo,null,-2);return;}
                bytes.write(buf,0,n);
            }
            receive(photo,bytes.toByteArray(),bytes.size()>0?bytes.size():-1);
        }catch(Exception e){receive(photo,null,-1);}
    }
    @Override protected void onActivityResult(int req,int result,Intent data){
        super.onActivityResult(req,result,data);
        final Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        boolean valid=uri!=null&&"content".equals(uri.getScheme());
        if(req==1||req==3){
            if(!valid){receive(req==3,null,result==RESULT_OK?-1:0);return;}
            new Thread(()->readDocument(req==3,uri),"read-card").start();
        }else if(req==2&&pending!=null){
            final byte[] bytes=pending;
            pending=null;
            if(!valid)return;
            new Thread(()->{
                try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new IOException();
                    out.write(bytes);
                }catch(Exception e){
                    runOnUiThread(()->{if(!isDestroyed())note("保存失败，请换一个文件夹重试");});
                    return;
                }
                runOnUiThread(()->{if(!isDestroyed())note("已保存文件");});
            },"save-card").start();
        }
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("typeof back==='function' && back()",s->{if(!"true".equals(s))moveTaskToBack(true);});
    }
    @Override protected void onDestroy(){updater.close();web.destroy();super.onDestroy();}
}
