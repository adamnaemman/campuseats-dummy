// Firebase errors have a `code`. Turn the common ones into messages people understand.
const MESSAGES = {
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/invalid-email': 'That email address is not valid.',
  'auth/email-already-in-use': 'An account with this email already exists. Log in instead.',
  'auth/weak-password': 'Password must be at least 6 characters.',
  'auth/too-many-requests': 'Too many attempts. Wait a minute and try again.',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
  'auth/popup-blocked': 'Your browser blocked the Google pop-up. Allow pop-ups for localhost.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
  'auth/wrong-password': 'Wrong email or password.', // memang dah ada dalam Week5 starter
  'auth/user-not-found': 'Wrong email or password.', // memang dah ada dalam Week5 starter
}

export function authErrorMessage(error) {
  return MESSAGES[error.code] ?? 'Something went wrong. Please try again.'
}
