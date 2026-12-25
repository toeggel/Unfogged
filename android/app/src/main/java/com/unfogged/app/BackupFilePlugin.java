package com.unfogged.app;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "BackupFile")
public class BackupFilePlugin extends Plugin {
    private String pendingContents;

    @PluginMethod
    public void save(PluginCall call) {
        String filename = call.getString("filename");
        String contents = call.getString("contents");
        if (filename == null || contents == null) {
            call.reject("Missing backup filename or contents.");
            return;
        }

        // Capacitor saves call data in Android's 1 MB instance state while the picker is open.
        pendingContents = contents;
        call.getData().remove("contents");
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/gpx+xml");
        intent.putExtra(Intent.EXTRA_TITLE, filename);
        try {
            startActivityForResult(call, intent, "saveResult");
        } catch (ActivityNotFoundException exception) {
            call.reject("No file picker available.", exception);
        }
    }

    @ActivityCallback
    private void saveResult(PluginCall call, ActivityResult result) {
        String contents = pendingContents;
        pendingContents = null;
        if (call == null) {
            return;
        }
        JSObject response = new JSObject();
        if (result.getResultCode() == Activity.RESULT_CANCELED) {
            response.put("saved", false);
            call.resolve(response);
            return;
        }
        Intent data = result.getData();
        if (contents == null) {
            call.reject("Backup data was lost. Please try again.");
            return;
        }
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) {
            call.reject("No backup file selected.");
            return;
        }

        execute(() -> {
            try (OutputStream output = getContext().getContentResolver().openOutputStream(data.getData(), "wt")) {
                if (output == null) {
                    call.reject("Could not open backup file.");
                    return;
                }
                output.write(contents.getBytes(StandardCharsets.UTF_8));
            } catch (IOException | SecurityException exception) {
                call.reject("Could not save backup file.", exception);
                return;
            }
            response.put("saved", true);
            call.resolve(response);
        });
    }
}
