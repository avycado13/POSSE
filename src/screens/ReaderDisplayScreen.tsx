import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  Platform,
  StyleSheet,
  TextInput,
} from 'react-native';
import List from '../components/List';
import ListItem from '../components/ListItem';
import { useStripeTerminal } from '@stripe/stripe-terminal-react-native';
import { colors } from '../colors';
import { useNavigation } from '@react-navigation/core';

export default function ReaderDisplayScreen() {
  const { setReaderDisplay, clearReaderDisplay } = useStripeTerminal();
  const navigation = useNavigation();
  const [cart, setCart] = useState<
    { itemDescription: string; quantity: number; amount: number }[]
  >([{ itemDescription: 'Red t-shirt', quantity: 1, amount: 5000 }]);

  const _setCartDisplay = async () => {
    const totalAmount = cart.reduce(
      (sum, item) => sum + item.amount * item.quantity,
      0
    );
    const tax = 200; // Example tax value, can be dynamic
    const total = totalAmount + tax;

    const { error } = await setReaderDisplay({
      currency: 'usd', // Use a static currency or make it dynamic
      tax,
      total,
      lineItems: cart.map((item) => ({
        displayName: item.itemDescription,
        quantity: item.quantity,
        amount: item.amount,
      })),
    });

    if (error) {
      console.log('error', error);
      Alert.alert('setReaderDisplay error', error.message);
      return;
    }

    Alert.alert('setReaderDisplay success');
    console.log('setReaderDisplay success');
  };

  const _clearReaderDisplay = async () => {
    const { error } = await clearReaderDisplay();

    if (error) {
      console.log('error', error);
      Alert.alert('clearReaderDisplay error', error.message);
    } else {
      console.log('clearReaderDisplay success');
      Alert.alert('clearReaderDisplay success');
    }
  };

  const addItemToCart = () => {
    setCart((prevCart) => [
      ...prevCart,
      { itemDescription: '', quantity: 1, amount: 0 },
    ]);
  };

  const removeItemFromCart = (index: number) => {
    setCart((prevCart) => prevCart.filter((_, i) => i !== index));
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="always"
    >
      {cart.map((item, index) => (
        <List key={index} bolded={false} topSpacing={false} title={`Item ${index + 1}`}>
          <TextInput
            placeholder="Item Description"
            value={item.itemDescription}
            onChangeText={(value) =>
              setCart((prevCart) =>
                prevCart.map((cartItem, i) =>
                  i === index ? { ...cartItem, itemDescription: value } : cartItem
                )
              )
            }
            style={styles.input}
          />
          <TextInput
            placeholder="Quantity"
            value={String(item.quantity)}
            keyboardType="number-pad"
            onChangeText={(value) =>
              setCart((prevCart) =>
                prevCart.map((cartItem, i) =>
                  i === index ? { ...cartItem, quantity: Number(value) } : cartItem
                )
              )
            }
            style={styles.input}
          />
          <TextInput
            placeholder="Amount"
            value={String(item.amount)}
            keyboardType="number-pad"
            onChangeText={(value) =>
              setCart((prevCart) =>
                prevCart.map((cartItem, i) =>
                  i === index ? { ...cartItem, amount: Number(value) } : cartItem
                )
              )
            }
            style={styles.input}
          />
          <ListItem title="Remove Item" onPress={() => removeItemFromCart(index)} />
        </List>
      ))}
      <ListItem title="Add Item" onPress={() => {navigation.navigate('BarcodeScannerScreen')}} />
      <List bolded={false} topSpacing={false} title="Display Actions">
        <ListItem
          title="Set reader display"
          testID="set-reader-display"
          disabled={cart.length === 0}
          onPress={_setCartDisplay}
        />
        <ListItem
          testID="clear-reader-display"
          title="Clear reader display"
          onPress={_clearReaderDisplay}
        />
      </List>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.light_gray,
    flex: 1,
    paddingVertical: 22,
  },
  input: {
    height: 44,
    backgroundColor: colors.white,
    paddingLeft: 16,
    marginBottom: 12,
    borderBottomColor: colors.gray,
    ...Platform.select({
      ios: {
        borderBottomWidth: StyleSheet.hairlineWidth,
      },
      android: {
        borderBottomWidth: 1,
        borderBottomColor: `${colors.gray}66`,
        color: colors.dark_gray,
      },
    }),
  },
});
