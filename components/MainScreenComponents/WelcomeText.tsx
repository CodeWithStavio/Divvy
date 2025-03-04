import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { moderateScale, verticalScale } from '~/utils/scaling';
import { useTheme } from '~/utils/ThemeContext';
import TypewriterText from '~/components/MainScreenComponents/TypewriterText';

interface WelcomeTextProps {
    userName: string;
    showWelcomeText: boolean;
    isUserDataLoaded: boolean;
    hasShownWelcome: boolean;
    setHasShownWelcome: (value: boolean) => void;
}

const WelcomeText: React.FC<WelcomeTextProps> = ({ userName, showWelcomeText, isUserDataLoaded, hasShownWelcome, setHasShownWelcome }) => {
    const theme = useTheme();
    const fullText = `Welcome Back\n${userName}!`;
    const [animationFinished, setAnimationFinished] = useState(false);

    useEffect(() => {
        if (showWelcomeText && isUserDataLoaded && !hasShownWelcome) {
            setAnimationFinished(false);
            setHasShownWelcome(true);
        }
    }, [showWelcomeText, isUserDataLoaded, hasShownWelcome, setHasShownWelcome]);

    return (
        <View style={{ marginBottom: verticalScale(15) }}>
            {showWelcomeText && isUserDataLoaded && !animationFinished ? (
                <TypewriterText
                    text={fullText}
                    delay={100}
                    style={{
                        color: theme.text,
                        fontSize: moderateScale(23),
                        fontWeight: 'bold',
                        fontFamily: 'PoppinsSemiBold',
                        marginBottom: verticalScale(7)
                    }}
                    highlightStyle={{ color: theme.accent }}
                    highlightText="Welcome Back"
                />
            ) : (
                <Text 
                    style={{
                        color: theme.text,
                        fontSize: moderateScale(23),
                        fontWeight: 'bold',
                        fontFamily: 'PoppinsSemiBold',
                        marginBottom: verticalScale(7)
                    }}
                    className="font-bold"
                >
                    <Text style={{ color: theme.accent }}>Welcome Back</Text>
                    {'\n'}
                    {userName}!
                </Text>
            )}
        </View>
    );
};

export default WelcomeText;