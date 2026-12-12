import Svg, { Circle, Path } from 'react-native-svg'

export function BrandLogo({ size = 24, color = '#FCFBF7' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M15.8 4.4A7.8 7.8 0 1 0 19.6 15.8A6.2 6.2 0 0 1 15.8 4.4Z"
        fill={color}
      />
      <Circle cx="17.5" cy="7.2" r="1.6" fill="#E8C684" />
    </Svg>
  )
}

export function CheckIcon({ size = 16, color = '#FFFFFF' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 12.5L9.5 17L19 7.5"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

export function FlameIcon({ size = 18, color = '#6B4710' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M12.4 2.8C12.4 2.8 17.5 7 17.5 12.2C17.5 16.4 14.9 19.8 11.9 19.8C8.8 19.8 6.5 17.3 6.5 13.9C6.5 11.1 8.1 9.1 9.2 8C9.2 8 9.6 10.6 11.4 10.6C12.8 10.6 12.4 6.5 12.4 2.8Z"
        fill={color}
      />
    </Svg>
  )
}
