import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { Stack, useRouter } from 'expo-router';
import { onSnapshot, query, collection, where, doc, deleteDoc, updateDoc, arrayRemove, getDoc } from 'firebase/firestore';
import React, { useState, memo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput,
  FlatList,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Animated, {
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from 'react-native-reanimated';

import { useTheme } from '../../utils/ThemeContext';
import { auth, db } from '../../firebaseConfig';
import { Group } from '../../firestore';

const AllGroupsScreen: React.FC = memo(() => {
  const theme = useTheme();
  const router = useRouter();
  const animation = useSharedValue(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [groups, setGroups] = useState<Group[]>([]);

  useEffect(() => {
    animation.value = withTiming(1, { duration: 900 });
    const user = auth.currentUser;
    if (user) {
      const groupsQuery = query(collection(db, 'Groups'), where('members', 'array-contains', user.uid));
      const unsubscribe = onSnapshot(groupsQuery, (snapshot) => {
        const updatedGroups = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Group));
        setGroups(updatedGroups);
      });

      return () => unsubscribe();
    }
  }, []);

  const handleDeleteGroup = async (groupId: string) => {
    const user = auth.currentUser;
    if (user) {
      const groupDocRef = doc(db, 'Groups', groupId);
      const groupSnap = await getDoc(groupDocRef);

      if (!groupSnap.exists()) {
        Alert.alert('Error', 'Group not found');
        return;
      }

      const groupData = groupSnap.data() as Group;

      if (groupData.createdBy === user.uid) {
        // User is the creator, prompt for group deletion
        Alert.alert(
          'Confirm Delete',
          'Since you are the main admin, the group will be deleted and its members will be exited automatically.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Yes', onPress: async () => {
              try {
                await deleteDoc(groupDocRef);
                setGroups(groups.filter(group => group.id !== groupId));
                Alert.alert('Success', 'Group deleted successfully.');
              } catch (error) {
                Alert.alert('Error', 'Failed to delete the group. Please try again.');
              }
            }},
          ],
          { cancelable: true }
        );
      } else {
        // User is a member, remove them from the group
        try {
          await updateDoc(groupDocRef, {
            members: arrayRemove(user.uid)
          });
          setGroups(groups.filter(group => group.id !== groupId));
          Alert.alert('Success', 'You have exited the group.');
        } catch (error) {
          Alert.alert('Error', 'Failed to exit the group. Please try again.');
        }
      }
    }
  };

  const confirmDeleteGroup = (groupId: string) => {
    Alert.alert(
      'Confirm Exit',
      'Are you sure you want to exit this group? \n \n All associated activities will be deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Yes', onPress: () => handleDeleteGroup(groupId) },
      ],
      { cancelable: true }
    );
  };

  const backgroundStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(animation.value, [0, 1], [1000, 0]),
      },
    ],
  }));

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderGroupItem = ({ item, index }: { item: Group; index: number }) => (
    <Animated.View
      entering={FadeInRight.delay(index * 100)}
      style={{ backgroundColor: theme.primary }}
      className="rounded-2xl p-4 mb-4 flex-row items-center justify-between"
    >
      <View className="flex-row items-center">
        <Ionicons
          name={item.type === 'Home' ? 'home' : item.type === 'Trip' ? 'airplane' : 'people'}
          size={24}
          color={theme.accent}
          style={{ marginRight: 10 }}
        />
        <View>
          <Text style={{ color: theme.text }} className="text-lg font-semibold">{item.name}</Text>
          <Text style={{ color: theme.text }}>{item.members.length} members</Text>
        </View>
      </View>
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={async () => {
            await Clipboard.setStringAsync(item.code);
            Alert.alert('Copied!', `Group code ${item.code} has been copied to clipboard.`);
          }}
        >
          <View style={{ backgroundColor: theme.accent }} className="rounded-lg p-2 mr-2">
            <Text style={{ color: theme.primary, fontFamily: 'PoppinsSemiBold' }} className="text-sm">
              Code: {item.code}
            </Text>
          </View>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => confirmDeleteGroup(item.id)}
        >
          <Ionicons name="trash" size={24} color={theme.accent} />
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  const renderEmptyState = () => (
    <View className="flex-1 justify-center items-center">
      <Text style={{ color: theme.text }} className="text-center mb-4">
        You're not in any groups yet. Create or join a group to get started!
      </Text>
      <TouchableOpacity
        style={{ backgroundColor: theme.accent }}
        className="rounded-2xl p-4"
        onPress={() => router.push('../Screens/Create_join')}
      >
        <Text style={{ color: theme.primary }} className="text-center font-semibold">
          Create or Join a Group
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={{ flex: 1 }}
    >
      <SafeAreaView style={{ flex: 1, backgroundColor: theme.primary }}>
        <StatusBar barStyle="light-content" backgroundColor={theme.primary} />
        <Stack.Screen
          options={{
            headerShown: true,
            headerTransparent: true,
            headerTitle: "My Groups",
            headerTitleAlign: "center",
            gestureEnabled: false,
            headerTitleStyle: {
              color: theme.text,
              fontSize: 20,
              fontFamily: 'PoppinsSemiBold',
            },
            headerLeft: () => (
              <TouchableOpacity onPress={() => router.back()}>
                <Ionicons name="arrow-back" size={24} color={theme.text} style={{ marginLeft: 15 }} />
              </TouchableOpacity>
            ),
            headerRight: () => (
              <TouchableOpacity onPress={() => router.push('../Screens/Create_join')}>
                <Ionicons name="add" size={24} color={theme.text} style={{ marginRight: 15 }} />
              </TouchableOpacity>
            ),
          }}
        />
        <Animated.View
          style={[
            backgroundStyle,
            { position: 'absolute', top: -50, left: 0, right: 0, height: '125%', backgroundColor: theme.background },
          ]}
          className="rounded-b-[50px] md:rounded-b-[80px]"
        />
        <View 
          className="flex-1 px-4 py-20 md:px-6 md:py-10"
          style={{ marginTop: Platform.OS === 'android' ? 40 : 0 }}
        >
          <View style={{ backgroundColor: theme.primary }} className="rounded-2xl p-4 mb-4 shadow-md">
            <View style={{ backgroundColor: theme.primary }} className="rounded-2xl flex-row items-center">
              <Ionicons name="search" size={24} color={theme.text} style={{ marginLeft: 15 }} />
              <TextInput
                style={{ color: theme.accent, flex: 1, paddingVertical: 12, paddingHorizontal: 10 }}
                className="rounded-2xl"
                placeholder="Search groups"
                placeholderTextColor={theme.text}
                value={searchQuery}
                onChangeText={setSearchQuery}
                keyboardAppearance="dark"
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')} style={{ padding: 10 }}>
                  <Ionicons name="close-circle" size={24} color={theme.text} />
                </TouchableOpacity>
              )}
            </View>
          </View>
          <FlatList
            data={filteredGroups}
            renderItem={renderGroupItem}
            keyExtractor={item => item.id}
            ListEmptyComponent={renderEmptyState}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
});

export default AllGroupsScreen;