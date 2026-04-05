import { Dimensions, Platform } from 'react-native';
export const { width, height } = Dimensions.get('window');
export const WINDOW = Dimensions.get('window');

export const w = width;
export const h = height;

export const isPhoneX =
    Platform.OS === 'ios' && (WINDOW.height === 812 || WINDOW.height === 896);

export const isLowerDevice = WINDOW.height <= 700;

export const isPhone12 =
    Platform.OS === 'ios' && (height === 844 || height === 926);

export const deviceType = WINDOW.width < 480 ? 'phone' : 'tablet';

export const isIphoneXFun = () => {
    const dim = Dimensions.get('window');

    return (
        // This has to be iOS
        Platform.OS === 'ios' &&
        // Check either, iPhone X or XR
        (isIPhoneXSize(dim) || isIPhoneXrSize(dim))
    );
};

const isIPhoneXSize = (dim: { height: number; width: number }) => {
    return (
        dim.height === 780 ||
        dim.width === 780 ||
        dim.height === 812 ||
        dim.width === 812 ||
        dim.height === 844 ||
        dim.width === 844 ||
        dim.height === 896 ||
        dim.width === 896 ||
        dim.height === 926 ||
        dim.width === 926
    );
};

const isIPhoneXrSize = (dim: { height: number; width: number }) => {
    return (
        dim.height === 780 ||
        dim.width === 780 ||
        dim.height === 812 ||
        dim.width === 812 ||
        dim.height === 844 ||
        dim.width === 844 ||
        dim.height === 896 ||
        dim.width === 896 ||
        dim.height === 926 ||
        dim.width === 926
    );
};

//Guideline sizes are based on standard ~5" screen mobile device
const guidelineBaseWidth = 428;
const guidelineBaseHeight = 926;
const horizontalScale = (size: number) => (width / guidelineBaseWidth) * size;
const verticalScale = (size: number) => (height / guidelineBaseHeight) * size;
export const getDeviceHeightPercentage = (percentage: number) => {
    return (percentage / 100) * height;
};

export const getDeviceWidthPercentage = (percentage: number) => {
    return (percentage / 100) * w;
};
const moderateScale = (size: number) => {
    const heightScale =
        Platform.OS === 'ios'
            ? isPhoneX
                ? WINDOW.height - 78
                : WINDOW.height
            : WINDOW.height - 24;
    return ((size - 2) * heightScale) / 667;
};

// Used via Metrics.baseMargin
const Metrics = {
    zero: 0,
    baseMargin: 10,
    doubleBaseMargin: 20,
    smallMargin: 5,
    textFieldRadius: 6,
    borderLineWidth: 1,
    screenWidth: width < height ? width : height,
    screenHeight: width < height ? height : width,
    navBarHeight: Platform.OS === 'ios' ? verticalScale(64) : verticalScale(54),
    scanerPreviewHeight: verticalScale(400),
    buttonRadius: 4,
    icons: {
        tiny: 16,
        small: 20,
        medium: 30,
        large: 45,
        xl: 50,
    },
    images: {
        small: 20,
        medium: 40,
        large: 60,
        logo: 200,
    },
    headerShadow: {
        shadowColor: 'grey',
        shadowOffset: { width: 1, height: 2.5 },
        shadowOpacity: 0.2,
        shadowRadius: 1,
        elevation: 2,
    },
    size: {
        s: 5,
        m: 10,
        l: 15,
        xl: 20,
        xxl: 25,
        xxxl: 30,
    },
};

export {
    horizontalScale,
    isIPhoneXrSize,
    isIPhoneXSize,
    Metrics,
    moderateScale,
    verticalScale,
};
