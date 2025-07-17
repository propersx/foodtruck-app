import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";
import { Button, Text, View } from "react-native";

export default function Dashboard() {
  const router = useRouter();

  const logout = async () => {
    await supabase.auth.signOut();
    router.replace("/");
  };

  // Replace this with YOUR TRUCK ID from the database!
  const truckId = "abf2b4d8-b760-4745-a10a-7ffc994bac8e";

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        gap: 12,
      }}
    >
      <Text style={{ fontSize: 24, marginBottom: 16 }}>Owner Dashboard</Text>

      <Button
        title="View My Trucks"
        onPress={() => router.push(`/owner/truck/${truckId}`)}
      />

      <Button
        title="Create a Truck"
        onPress={() => router.push("/owner/truck/new")}
      />

      <Button
        title="Manage Menu Items"
        onPress={() =>
          router.push({
            pathname: "/owner/truck/menu",
            params: { truckId },
          })
        }
      />

      <Button
        title="View Orders"
        onPress={() =>
          router.push({
            pathname: "/owner/truck/orders",
            params: { truckId },
          })
        }
      />

      <Button title="Logout" onPress={logout} />
    </View>
  );
}

