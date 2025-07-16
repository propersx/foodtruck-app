import { supabase } from "@/lib/supabase";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Alert, Button, Text, TextInput, View } from "react-native";

export default function NewMenuItem() {
  const router = useRouter();
  const { truckId: rawTruckId } = useLocalSearchParams();
  const truckId = Array.isArray(rawTruckId) ? rawTruckId[0] : rawTruckId;

  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");

  if (!truckId) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Error: Truck ID is missing.</Text>
      </View>
    );
  }

  const handleSave = async () => {
    if (!name.trim() || !price.trim()) {
      Alert.alert("Name and price are required.");
      return;
    }

    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      Alert.alert("Please enter a valid positive price.");
      return;
    }

    try {
      const { error } = await supabase
        .from("menu_items")
        .insert({
          truck_id: truckId,
          name,
          description: desc,
          price: numericPrice,
        });

      if (error) {
        console.error("Insert error:", error);
        Alert.alert("Error saving item: " + error.message);
        return;
      }

      Alert.alert("Success!", "Menu item created.");

      // ✅ Return to Manage Menu for the same truck
      router.replace({
        pathname: "/owner/truck/menu",
        params: { truckId },
      });
    } catch (err) {
      console.error("Unexpected error:", err);
      Alert.alert("Unexpected error: " + String(err));
    }
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 16 }}>Add Menu Item</Text>

      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={setName}
        style={{ borderBottomWidth: 1, marginBottom: 12 }}
      />
      <TextInput
        placeholder="Description"
        value={desc}
        onChangeText={setDesc}
        style={{ borderBottomWidth: 1, marginBottom: 12 }}
      />
      <TextInput
        placeholder="Price (e.g., 9.99)"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        style={{ borderBottomWidth: 1, marginBottom: 12 }}
      />

      <Button title="Save Item" onPress={handleSave} />

      <Button
        title="Go Back"
        onPress={() =>
          router.replace({
            pathname: "/owner/truck/menu",
            params: { truckId },
          })
        }
      />
    </View>
  );
}
