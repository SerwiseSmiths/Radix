package group.suyog.radix.truecaller;

import android.app.Activity;
import android.content.Intent;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.FragmentActivity;

import com.facebook.react.bridge.ActivityEventListener;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.BaseActivityEventListener;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;

import com.truecaller.android.sdk.ITrueCallback;
import com.truecaller.android.sdk.TrueError;
import com.truecaller.android.sdk.TrueProfile;
import com.truecaller.android.sdk.TruecallerSDK;
import com.truecaller.android.sdk.TruecallerSdkScope;

public class TruecallerAuthModule extends ReactContextBaseJavaModule implements ITrueCallback {

    private static final String TAG = "TruecallerAuthModule";
    private Promise pendingPromise;

    private final ActivityEventListener activityEventListener = new BaseActivityEventListener() {
        @Override
        public void onActivityResult(Activity activity, int requestCode, int resultCode, Intent data) {
            if (TruecallerSDK.getInstance() != null
                    && requestCode == TruecallerSDK.SHARE_PROFILE_REQUEST_CODE
                    && activity instanceof FragmentActivity) {
                TruecallerSDK.getInstance().onActivityResultObtained(
                        (FragmentActivity) activity, requestCode, resultCode, data);
            }
        }
    };

    public TruecallerAuthModule(ReactApplicationContext reactContext) {
        super(reactContext);
        TruecallerSdkScope scope = new TruecallerSdkScope.Builder(reactContext, this)
                .consentMode(TruecallerSdkScope.CONSENT_MODE_POPUP)
                .consentTitleOption(TruecallerSdkScope.SDK_CONSENT_TITLE_LOG_IN)
                .footerType(TruecallerSdkScope.FOOTER_TYPE_CONTINUE)
                .build();
        TruecallerSDK.init(scope);
        reactContext.addActivityEventListener(activityEventListener);
    }

    @Override
    public String getName() {
        return "TruecallerAuthModule";
    }

    @ReactMethod
    public void authenticate(Promise promise) {
        Activity activity = getCurrentActivity();
        if (activity == null || !(activity instanceof FragmentActivity)) {
            WritableMap err = Arguments.createMap();
            err.putString("error", "ERROR_TYPE_ACTIVITY_NOT_FOUND");
            promise.resolve(err);
            return;
        }
        if (TruecallerSDK.getInstance() == null) {
            WritableMap err = Arguments.createMap();
            err.putString("error", "ERROR_TYPE_NOT_SUPPORTED");
            promise.resolve(err);
            return;
        }
        if (!TruecallerSDK.getInstance().isUsable()) {
            WritableMap err = Arguments.createMap();
            err.putString("error", "ERROR_TYPE_TC_NOT_INSTALLED");
            promise.resolve(err);
            return;
        }
        this.pendingPromise = promise;
        TruecallerSDK.getInstance().getUserProfile((FragmentActivity) activity);
    }

    @Override
    public void onSuccessProfileShared(@NonNull TrueProfile trueProfile) {
        if (pendingPromise == null) return;
        try {
            WritableMap map = Arguments.createMap();
            map.putBoolean("successful", true);
            map.putString("firstName", trueProfile.firstName);
            map.putString("lastName", trueProfile.lastName);
            map.putString("phoneNumber", trueProfile.phoneNumber);
            map.putString("payload", trueProfile.payload);
            map.putString("signature", trueProfile.signature);
            map.putString("requestNonce", trueProfile.requestNonce);
            map.putString("countryCode", trueProfile.countryCode != null ? trueProfile.countryCode : "");
            pendingPromise.resolve(map);
        } finally {
            pendingPromise = null;
        }
    }

    @Override
    public void onFailureProfileShared(@NonNull TrueError trueError) {
        if (pendingPromise == null) return;
        try {
            WritableMap map = Arguments.createMap();
            map.putString("error", "ERROR_CODE_" + trueError.getErrorType());
            pendingPromise.resolve(map);
        } finally {
            pendingPromise = null;
        }
    }

    @Override
    public void onVerificationRequired(@Nullable TrueError trueError) {
        if (pendingPromise != null) {
            WritableMap map = Arguments.createMap();
            map.putString("error", "ERROR_VERIFICATION_REQUIRED");
            pendingPromise.resolve(map);
            pendingPromise = null;
        }
    }
}
