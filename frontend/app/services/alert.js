import { Alert, Platform } from 'react-native';

/**
 * Cross-platform alert helper.
 * Alert.alert() doesn't work on React Native Web.
 * This falls back to window.alert() / window.confirm() on web.
 */

// Simple alert (OK button only)
export const showAlert = (title, message) => {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n${message}` : title);
  } else {
    Alert.alert(title, message || '');
  }
};

// Confirm dialog (OK / Cancel) — returns true if confirmed
export const showConfirm = (title, message, onConfirm, onCancel) => {
  if (Platform.OS === 'web') {
    const result = window.confirm(message ? `${title}\n${message}` : title);
    if (result && onConfirm) onConfirm();
    else if (!result && onCancel) onCancel();
  } else {
    Alert.alert(title, message || '', [
      { text: 'Cancel', style: 'cancel', onPress: onCancel },
      { text: 'OK', style: 'destructive', onPress: onConfirm },
    ]);
  }
};

// Alert with callback on dismiss (navigates back after OK, etc.)
export const showAlertWithAction = (title, message, onOK) => {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n${message}` : title);
    if (onOK) onOK();
  } else {
    Alert.alert(title, message || '', [
      { text: 'OK', onPress: onOK },
    ]);
  }
};
