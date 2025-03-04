import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '~/utils/ThemeContext';

const LoadingOverlay: React.FC = () => {
    const theme = useTheme();

    return (
        <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.accent} />
        </View>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
});

export default LoadingOverlay;