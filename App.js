import React, { useState, useEffect, useRef } from 'react';
import {View, Text, TextInput, FlatList, Button, Image,StyleSheet, TouchableOpacity, ScrollView, Alert, Animated} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

const Tab = createBottomTabNavigator();
const quotes = [
  {text: "Dream, dream, dream. Dreams transform into thoughts and thoughts result in action.",author: "Dr. A.P.J. Abdul Kalam"},
  {text: "You have to dream before your dreams can come true.",author: "Dr. A.P.J. Abdul Kalam"},
  {text: "Arise, awake, and stop not until the goal is reached.",author: "Swami Vivekananda"},
  {text: "Take up one idea. Make that one idea your life – think of it, dream of it, live on that idea.",author: "Swami Vivekananda"},
  {text: "The best way to find yourself is to lose yourself in the service of others.",author: "Mahatma Gandhi" },
  {text: "You may never know what results come from your actions. But if you do nothing, there will be no result.",author: "Mahatma Gandhi"},
  {text: "Before you start some work, always ask yourself three questions – Why am I doing it, What the results might be, and Will I be successful.",author: "Chanakya"},
  {text: "A person should not be too honest. Straight trees are cut first and honest people are screwed first.",author: "Chanakya"},
  {text: "You can’t cross the sea merely by standing and staring at the water.",author: "Rabindranath Tagore"},
  {text: "Reach high, for stars lie hidden in your soul. Dream deep, for every dream precedes the goal.",author: "Rabindranath Tagore"},
  {text: "Life is a difficult game. You can win it only by retaining your birthright to be a person.",author: "Dr. A.P.J. Abdul Kalam"},
  {text: "Strength does not come from physical capacity. It comes from an indomitable will.",author: "Mahatma Gandhi"},
  {text: "All power is within you; you can do anything and everything.", author: "Swami Vivekananda" },
  {text: "Difficulties in your life do not come to destroy you, but to help you realize your hidden potential and power.",author: "Dr. A.P.J. Abdul Kalam"},
  {text: "Look at the sky. We are not alone. The whole universe is friendly to us and conspires only to give the best to those who dream and work.",author: "Dr. A.P.J. Abdul Kalam"},
  {text: "If you want to walk fast, walk alone. But if you want to walk far, walk together.", author: "Ratan Tata"},
  {text: "I don’t believe in taking right decisions. I take decisions and then make them right.",author: "Ratan Tata"},
  {text: "The path from dreams to success does exist. May you have the vision to find it, the courage to get on to it, and the perseverance to follow it.",author: "Kalpana Chawla"},
  {text: "My message, especially to young people is to have courage to think differently.",  author: "Dr. A.P.J. Abdul Kalam" },
  {text: "Education is the most powerful weapon which you can use to change the world.", author: "Dr. B.R. Ambedkar" } 
];

function MotivationScreen() {
  const [index, setIndex] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const nextQuote = () => {
    setIndex((prev) => (prev + 1) % quotes.length);
    fadeIn();
  };

  const fadeIn = () => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    fadeIn();
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <View style={styles.card}>
        <Image
          source={{ uri: `https://picsum.photos/1600/900?random=${index}&time=${Date.now()}` }}
          style={styles.image}
        />
        <Text style={styles.quoteText}>{quotes[index].text}</Text>
        <Text style={styles.authorText}>- {quotes[index].author}</Text>

        <TouchableOpacity style={styles.button} onPress={nextQuote}>
          <Text style={styles.buttonText}>Next ➡️</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

function JournalScreen() {
  const [entry, setEntry] = useState('');
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    loadEntries();
  }, []);

  const loadEntries = async () => {
    const saved = await AsyncStorage.getItem('journal');
    if (saved) setEntries(JSON.parse(saved));
  };

  const saveEntry = async () => {
    if (entry.trim() === '') {
      Alert.alert('Empty Entry', 'Please write something.');
      return;
    }
    const updated = [...entries, { id: Date.now().toString(), text: entry }];
    setEntries(updated);
    await AsyncStorage.setItem('journal', JSON.stringify(updated));
    setEntry('');
  };

  const deleteEntry = async (id) => {
    const updated = entries.filter((item) => item.id !== id);
    setEntries(updated);
    await AsyncStorage.setItem('journal', JSON.stringify(updated));
  };

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="What’s on your mind today?"
        value={entry}
        onChangeText={setEntry}
        style={styles.input}
      />
      <Button title="Save Entry" onPress={saveEntry} />
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text>{item.text}</Text>
            <TouchableOpacity onPress={() => deleteEntry(item.id)}>
              <Text style={{ color: 'red', marginTop: 5 }}>Delete❌</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

function MeScreen() {
  const [location, setLocation] = useState(null);
  const [hasLocPermission, setHasLocPermission] = useState(null);
  const [photoUri, setPhotoUri] = useState(null);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('My Profile');
  const fileInputRef = useRef(null); 

  useEffect(() => {
    (async () => {
      const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
      const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
      setHasLocPermission(locStatus === 'granted');
    })();
  }, []);

  const getLocation = async () => {
    if (!hasLocPermission) return;
    const loc = await Location.getCurrentPositionAsync({});
    setLocation(loc.coords);
  };

  const chooseImage = async () => {
    if (Platform.OS === 'web') {
      fileInputRef.current.click();
      return;
    }

    Alert.alert(
      'Select Image Source',
      'Choose the image source',
      [
        {
          text: 'Camera',
          onPress: async () => {
            const result = await ImagePicker.launchCameraAsync({
              allowsEditing: true,
              aspect: [1, 1],
              quality: 1,
            });

            if (!result.canceled) {
              setPhotoUri(result.assets[0].uri);
            }
          },
        },
        {
          text: 'Gallery',
          onPress: async () => {
            const result = await ImagePicker.launchImageLibraryAsync({
              allowsEditing: true,
              aspect: [1, 1],
              quality: 1,
            });

            if (!result.canceled) {
              setPhotoUri(result.assets[0].uri);
            }
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  const handleWebImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const uri = URL.createObjectURL(file);
      setPhotoUri(uri);
    }
  };

  const saveUsername = () => {
    if (username.trim()) {
      setDisplayName(username.trim());
      setUsername('');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>👤 {displayName}</Text>

      {photoUri ? (
        <Image source={{ uri: photoUri }} style={styles.profileImage} />
      ) : (
        <View style={[styles.profileImage, { backgroundColor: '#ddd', justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: '#888' }}>No Photo</Text>
        </View>
      )}

      <TextInput
        placeholder="Enter your name"
        value={username}
        onChangeText={setUsername}
        style={styles.input}
      />

      <TouchableOpacity style={styles.button} onPress={saveUsername}>
        <Text style={styles.buttonText}>Save Name</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.button} onPress={chooseImage}>
        <Text style={styles.buttonText}>Add / Change Profile Photo 📷</Text>
      </TouchableOpacity>
 
      {Platform.OS === 'web' && (
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: 'none' }}
          onChange={handleWebImageChange}
        />
      )}

      <TouchableOpacity style={styles.button} onPress={getLocation}>
        <Text style={styles.buttonText}>Get My Location 🌍</Text>
      </TouchableOpacity>

      {location && (
        <Text style={{ marginVertical: 10 }}>
          📍 Latitude: {location.latitude.toFixed(4)}{"\n"}
          📍 Longitude: {location.longitude.toFixed(4)}{"\n"}
          📍 Accuracy: {location.accuracy.toFixed(4)}
        </Text>
      )}
    </ScrollView>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="Motivate" component={MotivationScreen} />
        <Tab.Screen name="Journal" component={JournalScreen} />
        <Tab.Screen name="Me" component={MeScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffe9ec',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    elevation: 5,
    width: '100%',
    height: 500,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: 12,
    marginBottom: 20,
  },
  quoteText: {
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 10,
    fontWeight: '700',
    fontFamily: 'serif',
  },
  authorText: {
    fontStyle: 'italic',
    color: '#2c2928ff',
    marginBottom: 20,
    fontWeight: '400',
  },
  button: {
    backgroundColor: '#ff5c8d',
    padding: 12,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    display: 'flex',
  },
  input: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
    width: '100%',
  },
  listItem: {
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    width: '100%',
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  profileImage: {
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 4,
    borderColor: '#ff5c8d',
    marginVertical: 20,
    alignSelf: 'center',
  },
});

