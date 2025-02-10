import React, { useEffect, useState, useRef } from 'react';
import { Text, TextStyle } from 'react-native';

interface TypewriterTextProps {
    text: string;
    delay?: number;
    style?: TextStyle;
    highlightStyle?: TextStyle;
    highlightText?: string;
}

const TypewriterText: React.FC<TypewriterTextProps> = ({ text, delay = 100, style, highlightStyle, highlightText }) => {
    const [displayedText, setDisplayedText] = useState('');
    const [showCursor, setShowCursor] = useState(true);
    const [isTypingComplete, setIsTypingComplete] = useState(false);
    const cursorRef = useRef<NodeJS.Timeout | null>(null);
    const typingRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        let i = 0;
        typingRef.current = setInterval(() => {
            if (i < text.length) {
                setDisplayedText(text.substring(0, i + 1));
                i++;
            } else {
                if (typingRef.current) clearInterval(typingRef.current);
                setIsTypingComplete(true);
            }
        }, delay);

        cursorRef.current = setInterval(() => {
            setShowCursor((prev) => !prev);
        }, 500);

        return () => {
            if (typingRef.current) clearInterval(typingRef.current);
            if (cursorRef.current) clearInterval(cursorRef.current);
        };
    }, [text, delay]);

    const renderText = () => {
        if (!highlightText) {
            return displayedText;
        }

        const parts = displayedText.split(new RegExp(`(${highlightText})`, 'gi'));
        return (
            <>
                {parts.map((part, index) => (
                    <Text key={index} style={part.toLowerCase() === highlightText.toLowerCase() ? highlightStyle : undefined}>
                        {part}
                    </Text>
                ))}
            </>
        );
    };

    return (
        <Text style={style}>
            {renderText()}
            {!isTypingComplete && <Text style={{ opacity: showCursor ? 1 : 0 }}>|</Text>}
        </Text>
    );
};

export default TypewriterText;