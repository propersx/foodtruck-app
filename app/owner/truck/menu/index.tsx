import { supabase } from "@/lib/supabase";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  Image,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function ManageMenu() {
  const router = useRouter();
  const { truckId: rawTruckId } = useLocalSearchParams();
  const truckId = Array.isArray(rawTruckId) ? rawTruckId[0] : rawTruckId;

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<any[]>([]);

  console.log("TRUCK ID:", truckId);

  useEffect(() => {
    if (!truckId) return;

    const fetchMenuItems = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .eq("truck_id", truckId)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching menu items:", error);
        Alert.alert("Error", "Could not load menu items.");
      } else {
        setItems(data || []);
      }
      setLoading(false);
    };

    fetchMenuItems();
  }, [truckId]);

  if (!truckId) {
    return (
      <View style={styles.center}>
        <Text>Truck ID not provided.</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text style={styles.header}>Manage Menu Items</Text>

      <Button
        title="Add New Item"
        onPress={() =>
          router.push({
            pathname: "/owner/truck/menu/new",
            params: { truckId },
          })
        }
      />

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingVertical: 12 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {item.image_url ? (
              <Image
                source={{ uri: item.image_url }}
                style={styles.image}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.placeholder}>
                <Text style={{ color: "#999" }}>No Image</Text>
              </View>
            )}
            <Text style={styles.itemName}>
              {item.name} — ${Number(item.price).toFixed(2)}
            </Text>
            <Text style={styles.itemDesc}>{item.description}</Text>
            <View style={styles.row}>
              <Button
                title="Edit"
                onPress={() =>
                  router.push({
                    pathname: "/owner/truck/menu/edit",
                    params: { id: item.id, truckId },
                  })
                }
              />
              <Button
                title="Delete"
                color="red"
                onPress={() => {
                  Alert.alert("Delete?", "Are you sure?", [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: async () => {
                        const { error } = await supabase
                          .from("menu_items")
                          .delete()
                          .eq("id", item.id);
                        if (error) {
                          console.error("Delete error:", error);
                          Alert.alert("Error deleting item.");
                        } else {
                          setItems((prev) =>
                            prev.filter((i) => i.id !== item.id)
                          );
                        }
                      },
                    },
                  ]);
                }}
              />
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { fontSize: 24, marginBottom: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    elevation: 2,
  },
  image: {
    width: "100%",
    height: 140,
    borderRadius: 6,
    marginBottom: 8,
  },
  placeholder: {
    width: "100%",
    height: 140,
    backgroundColor: "#eee",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  itemName: { fontSize: 16, fontWeight: "bold" },
  itemDesc: { color: "#555", marginVertical: 4 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
});
