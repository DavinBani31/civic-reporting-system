import AsyncStorage from '@react-native-async-storage/async-storage';

export async function getStoredSession() {
  try {
    const sessionStr = await AsyncStorage.getItem("session");
    if (!sessionStr) return null;
    return JSON.parse(sessionStr);
  } catch (error) {
    return null;
  }
}

export async function saveSession(session: any) {
  try {
    await AsyncStorage.setItem("session", JSON.stringify(session));
  } catch (error) {
  }
}

export async function clearSession() {
  try {
    await AsyncStorage.removeItem("session");
  } catch (error) {
  }
}
