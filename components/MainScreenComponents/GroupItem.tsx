import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { moderateScale, verticalScale, scale } from '~/utils/scaling';
import { Group } from '~/firestore';
import { useTheme } from '~/utils/ThemeContext';

interface GroupItemProps {
    item: Group;
    index: number;
}

const GroupItem: React.FC<GroupItemProps> = ({ item, index }) => {
    const theme = useTheme();

    return (
        <Animated.View
            entering={FadeInRight.delay(index * 100)}
            className="bg-primary rounded-2xl flex-row items-center"
            style={{ backgroundColor: theme.primary, padding: moderateScale(11), marginBottom: verticalScale(9) }}
        >
            <Ionicons name={item.type === 'Home' ? 'home' : item.type === 'Trip' ? 'airplane' : 'people'} size={moderateScale(21)} color={theme.accent} style={{ marginRight: scale(9) }} />
            <View>
                <Text className="font-semibold" style={{ color: theme.text, fontSize: moderateScale(15) }}>{item.name}</Text>
                <Text style={{ color: theme.text, fontSize: moderateScale(12) }}>{item.members.length} members</Text>
            </View>
        </Animated.View>
    );
};

export default GroupItem;