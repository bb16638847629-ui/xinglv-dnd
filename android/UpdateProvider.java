package local.xinglv.sheet;

import android.content.*;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

// The package installer only gets a temporary read grant for this one verified file.
public final class UpdateProvider extends ContentProvider {
    static final Uri URI=Uri.parse("content://local.xinglv.sheet.update/Xinglv.apk");
    static final String TYPE="application/vnd.android.package-archive";
    static File file(Context c){return new File(c.getCacheDir(),"verified.apk");}
    @Override public boolean onCreate(){return true;}
    @Override public String getType(Uri u){return URI.equals(u)?TYPE:null;}
    @Override public ParcelFileDescriptor openFile(Uri u,String mode) throws FileNotFoundException {
        if(!URI.equals(u)||!"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(getContext()),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri u,String[] projection,String where,String[] args,String order){
        if(!URI.equals(u))return null;
        String[] columns=projection!=null?projection:new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor cursor=new MatrixCursor(columns);
        MatrixCursor.RowBuilder row=cursor.newRow();
        for(String col:columns){
            if(OpenableColumns.DISPLAY_NAME.equals(col))row.add("Xinglv.apk");
            else if(OpenableColumns.SIZE.equals(col))row.add(file(getContext()).length());
            else row.add(null);
        }
        return cursor;
    }
    @Override public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String w,String[] a){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues v,String w,String[] a){throw new UnsupportedOperationException();}
}
