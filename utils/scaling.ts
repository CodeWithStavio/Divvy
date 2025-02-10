import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 812;

export const scale = (size: number) => (width / guidelineBaseWidth) * size * 0.95;
export const verticalScale = (size: number) => (height / guidelineBaseHeight) * size * 0.95;
export const moderateScale = (size: number, factor = 0.5) => size + (scale(size) - size) * factor;