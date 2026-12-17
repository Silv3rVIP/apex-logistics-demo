// Demo Mode Local Profile Store (Zero external Firebase dependency)
const STORAGE_KEY = "apex_demo_user_profile_v1";

export async function fetchUserProfile(uid) {
  if (typeof window === "undefined" || !uid) return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function saveUserProfile(uid, profileData) {
  const payload = { ...profileData, uid, updatedAt: new Date().toISOString() };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {}
  }
  return payload;
}

export async function uploadUserAvatar() {
  return null;
}

export async function changeUserPassword() {
  return true;
}

export async function getAllUsersFromFirestore() {
  return [];
}

export async function updateUserRoleInFirestore() {
  return true;
}

export async function fetchUserSuggestions() {
  return [];
}

export async function submitUserSuggestion(payload = {}) {
  return {
    success: true,
    id: `sug-${Date.now()}`,
    ...payload,
    createdAt: new Date().toISOString(),
  };
}
