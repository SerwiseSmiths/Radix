import Svg, { Path } from "react-native-svg"

const DownArrow = ({ height = 7, width = 13, color = "#000", ...props }: { height: number, width: number, color: string }) => {
    return (
        <Svg
            width={width}
            height={height}
            viewBox="0 0 13 7"
            fill="none"
            {...props}
        >
            <Path
                d="M6.374 7a.88.88 0 0 0 .58-.24l5.471-5.252A.878.878 0 0 0 11.208.243l-4.862 4.67L1.484.244A.878.878 0 0 0 .267 1.508l5.47 5.252a.88.88 0 0 0 .637.24"
                fill={color}
            />
        </Svg>
    )
};
export default DownArrow;
