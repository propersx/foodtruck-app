import { supabase } from "@/lib/supabase";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Button,
    FlatList,
    StyleSheet,
    Text,
    View,
} from "react-native";

export default function OrdersList() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadOrders = async () => {
    setLoading(true);

    // Get logged-in user
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      console.error("User error:", userError);
      Alert.alert("Error", "Unable to load user.");
      setLoading(false);
      return;
    }

    const ownerId = userData.user.id;

    // Fetch trucks owned by this user
    const { data: trucksData, error: trucksError } = await supabase
      .from("trucks")
      .select("id")
      .eq("owner_id", ownerId);

    if (trucksError || !trucksData) {
      console.error("Trucks error:", trucksError);
      Alert.alert("Error", "Unable to load trucks.");
      setLoading(false);
      return;
    }

    const truckIds = trucksData.map((t) => t.id);

    if (truckIds.length === 0) {
      Alert.alert("No trucks found", "You don't have any trucks yet.");
      setOrders([]);
      setLoading(false);
      return;
    }

    // Fetch orders for those trucks
    const { data: ordersData, error: ordersError } = await supabase
      .from("orders")
      .select("*")
      .in("truck_id", truckIds)
      .order("created_at", { ascending: false });

    if (ordersError) {
      console.error("Orders error:", ordersError);
      Alert.alert("Error", "Unable to load orders.");
      setLoading(false);
      return;
    }

    setOrders(ordersData || []);
    setLoading(false);
  };

  const updateStatus = async (orderId: string, status: string) => {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId);

    if (error) {
      console.error("Update error:", error);
      Alert.alert("Error", "Could not update order status.");
      return;
    }

    Alert.alert("Success", `Order marked as ${status}.`);
    loadOrders();
  };

  useEffect(() => {
    loadOrders();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (orders.length === 0) {
    return (
      <View style={styles.center}>
        <Text>No orders yet.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={orders}
      keyExtractor={(item) => item.id}
      contentContainerStyle={{ padding: 16 }}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.header}>Order #{item.id.slice(0, 8)}</Text>
          <Text style={styles.status}>Status: {item.status}</Text>
          <Text style={styles.total}>Total: ${item.total.toFixed(2)}</Text>
          <Text style={styles.itemsLabel}>Items:</Text>
          {item.items && Array.isArray(item.items) ? (
            item.items.map((i: any, index: number) => (
              <Text key={index} style={styles.itemLine}>
                • {i.name} x{i.quantity}
              </Text>
            ))
          ) : (
            <Text style={styles.itemLine}>No items</Text>
          )}
          <View style={styles.buttons}>
            <Button
              title="Mark Completed"
              onPress={() => updateStatus(item.id, "completed")}
            />
            <View style={{ width: 12 }} />
            <Button
              title="Cancel"
              color="red"
              onPress={() => updateStatus(item.id, "canceled")}
            />
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    elevation: 2,
  },
  header: {
    fontWeight: "bold",
    fontSize: 16,
    marginBottom: 4,
  },
  status: {
    marginBottom: 4,
    color: "#555",
  },
  total: {
    marginBottom: 4,
  },
  itemsLabel: {
    fontWeight: "bold",
    marginTop: 8,
  },
  itemLine: {
    marginLeft: 8,
  },
  buttons: {
    flexDirection: "row",
    marginTop: 8,
  },
});
