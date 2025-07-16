import { supabase } from "@/lib/supabase";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Button, Text, TextInput, View } from "react-native";

export default function EditMenuItem() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [price, setPrice] = useState("");

  useEffect(() => {
    if (!id || typeof id !== "string") return;

    const fetchItem = async () => {
      setLoading(true);
      console.log("Fetching menu item with id:", id);

      const { data, error } = await supabase
        .from("menu_items")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.error("Fetch error:", error);
        Alert.alert("Error", "Could not load menu item.");
        setLoading(false);
        return;
      }

      console.log("Fetched item data:", data);
      setName(data.name ?? "");
      setDesc(data.description ?? "");
      setPrice(data.price ? String(data.price) : "");
      setLoading(false);
    };

    fetchItem();
  }, [id]);

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert("Name required");
      return;
    }
    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice)) {
      Alert.alert("Enter a valid price.");
      return;
    }

    console.log("Updating menu item:", { id, name, desc, price: numericPrice });

    const { error } = await supabase
      .from("menu_items")
      .update({
        name,
        description: desc,
        price: numericPrice,
      })
      .eq("id", id);

    if (error) {
      console.error("Update error:", error);
      Alert.alert("Error updating item: " + error.message);
      return;
    }

    Alert.alert("Success", "Item updated!");
    router.replace("/owner/truck/menu");
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={{ fontSize: 24, marginBottom: 16 }}>Edit Menu Item</Text>

      <TextInput
        placeholder="Name"
        value={name}
        onChangeText={setName}
        style={{
          borderWidth: 1,
          borderColor: "#000",
          borderRadius: 4,
          padding: 8,
          marginBottom: 12,
        }}
      />
      <TextInput
        placeholder="Description"
        value={desc}
        onChangeText={setDesc}
        style={{
          borderWidth: 1,
          borderColor: "#000",
          borderRadius: 4,
          padding: 8,
          marginBottom: 12,
        }}
      />
      <TextInput
        placeholder="Price"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
        style={{
          borderWidth: 1,
          borderColor: "#000",
          borderRadius: 4,
          padding: 8,
          marginBottom: 12,
        }}
      />

      <Button title="Save Changes" onPress={handleSave} />
    </View>
  );
}
