import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInLeft } from 'react-native-reanimated';
import { moderateScale, verticalScale, scale } from '~/utils/scaling';
import { Activity } from '~/firestore';
import { useTheme } from '~/utils/ThemeContext';

interface ActivityItemProps {
    item: Activity;
    index: number;
}

const ActivityItem: React.FC<ActivityItemProps> = ({ item, index }) => {
    const theme = useTheme();

    return (
        <Animated.View
            entering={FadeInLeft.delay(index * 100)}
            className="flex-row items-center"
            style={{ backgroundColor: theme.primary, borderRadius: moderateScale(11), padding: moderateScale(9), marginBottom: verticalScale(9) }}
        >
            <Ionicons name={item.icon as any} size={moderateScale(19)} color={theme.accent} style={{ marginRight: scale(9) }} />
            <View style={{ flex: 1 }}>
                <Text style={{ color: theme.text, fontSize: moderateScale(13) }}>
                    {item.description}
                </Text>
                <Text style={{ color: theme.accent, fontSize: moderateScale(11) }}>
                    {item.groupName} • {item.date}
                </Text>
            </View>
            <Text style={{ color: theme.accent, fontSize: moderateScale(13) }}>
                ${item.amount.toFixed(2)}
            </Text>
        </Animated.View>
    );
};

export default ActivityItem;