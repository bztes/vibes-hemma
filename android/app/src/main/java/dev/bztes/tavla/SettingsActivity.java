package dev.bztes.tavla;

import android.app.admin.DevicePolicyManager;
import android.content.Intent;
import android.os.Bundle;
import android.provider.Settings;
import android.text.InputType;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.preference.EditTextPreference;
import androidx.preference.Preference;
import androidx.preference.PreferenceFragmentCompat;
import androidx.preference.SwitchPreferenceCompat;

import com.google.android.material.color.DynamicColors;

/** Server address, how the screen goes off, and the way out of the kiosk. Changes apply at once. */
public class SettingsActivity extends AppCompatActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        DynamicColors.applyToActivityIfAvailable(this);
        super.onCreate(savedInstanceState);
        if (getSupportActionBar() != null && !new Prefs(this).url().isEmpty()) {
            getSupportActionBar().setDisplayHomeAsUpEnabled(true);
        }
        if (savedInstanceState == null) {
            getSupportFragmentManager()
                    .beginTransaction()
                    .replace(android.R.id.content, new SettingsFragment())
                    .commit();
        }
    }

    @Override
    public boolean onSupportNavigateUp() {
        finish();
        return true;
    }

    public static class SettingsFragment extends PreferenceFragmentCompat {
        private SwitchPreferenceCompat realOff;
        private Preference admin;
        /** the switch was turned on before device admin was allowed: turn it on once it is */
        private boolean realOffPending;

        @Override
        public void onCreatePreferences(@Nullable Bundle savedInstanceState, @Nullable String rootKey) {
            getPreferenceManager().setSharedPreferencesName(Prefs.NAME);
            setPreferencesFromResource(R.xml.settings, rootKey);

            EditTextPreference url = findPreference("url");
            url.setSummaryProvider(p -> {
                String text = ((EditTextPreference) p).getText();
                return text == null || text.isEmpty() ? "Not set" : text;
            });
            url.setOnBindEditTextListener(edit -> {
                edit.setHint("http://192.168.1.10:3000");
                edit.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
                edit.setSingleLine(true);
                edit.setSelection(edit.getText().length());
            });
            url.setOnPreferenceChangeListener((p, value) -> {
                String address = Prefs.normalize((String) value);
                if (address.isEmpty()) {
                    Toast.makeText(requireContext(), "Enter the address of Tavla", Toast.LENGTH_SHORT).show();
                    return false;
                }
                if (address.equals(value)) return true;
                url.setText(address);
                return false;
            });

            realOff = findPreference("realOff");
            realOff.setOnPreferenceChangeListener((p, value) -> {
                if ((Boolean) value && !Screen.adminActive(requireContext())) {
                    realOffPending = true;
                    requestAdmin();
                    return false;
                }
                return true;
            });

            admin = findPreference("admin");
            admin.setOnPreferenceClickListener(p -> {
                requestAdmin();
                return true;
            });

            findPreference("home").setOnPreferenceClickListener(p -> {
                openHomeSettings();
                return true;
            });
            findPreference("android").setOnPreferenceClickListener(p -> {
                startActivity(new Intent(Settings.ACTION_SETTINGS));
                return true;
            });

            // first start: ask for the address right away
            if (savedInstanceState == null && (url.getText() == null || url.getText().isEmpty())) {
                onDisplayPreferenceDialog(url);
            }
        }

        @Override
        public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
            super.onViewCreated(view, savedInstanceState);
            // edge to edge: keep the last rows clear of the navigation bar
            android.view.ViewGroup list = getListView();
            list.setClipToPadding(false);
            ViewCompat.setOnApplyWindowInsetsListener(list, (v, insets) -> {
                Insets bars = insets.getInsets(
                        WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
                v.setPadding(bars.left, 0, bars.right, bars.bottom);
                return insets;
            });
        }

        @Override
        public void onResume() {
            super.onResume();
            boolean active = Screen.adminActive(requireContext());
            if (active && realOffPending) realOff.setChecked(true);
            realOffPending = false;
            admin.setSummary(active
                    ? "Allowed: Tavla can switch the display off"
                    : "Not allowed. Tap to allow. Also set the lock screen to None or Swipe.");
            admin.setSelectable(!active);
        }

        private void requestAdmin() {
            Intent intent = new Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN);
            intent.putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, Screen.admin(requireContext()));
            intent.putExtra(DevicePolicyManager.EXTRA_ADD_EXPLANATION, getString(R.string.admin_description));
            startActivity(intent);
        }

        private void openHomeSettings() {
            try {
                startActivity(new Intent(Settings.ACTION_HOME_SETTINGS));
            } catch (Exception e) {
                startActivity(new Intent(Settings.ACTION_SETTINGS));
            }
        }
    }
}
