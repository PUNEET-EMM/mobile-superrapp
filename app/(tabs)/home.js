import { Button, Text, View } from "react-native";
import { useAuth } from "../../context/AuthContext";

export default function HomeScreen() {
  const { user, logout } = useAuth();

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 18, marginBottom: 10 }}>
        Welcome to Home 🎉
      </Text>

      {user?.token ? (
        <Text selectable style={{ fontSize: 14, color: "gray", marginBottom: 20 }}>
          Token: {user.token}
        </Text>
      ) : (
        <Text>No token found</Text>
      )}

      <Button title="Logout" onPress={logout} />
    </View>
  );
}
