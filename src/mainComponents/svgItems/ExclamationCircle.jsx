const ExclamationCircleSVG = (props) => (
  <svg
    width={50}
    height={50}
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <defs>
      <filter id="exclamation-circle_svg__a">
        <feColorMatrix
          in="SourceGraphic"
          values="0 0 0 0 0.807843 0 0 0 0 0.227451 0 0 0 0 0.188235 0 0 0 1.000000 0"
        />
      </filter>
    </defs>
    <g fill="none" fillRule="evenodd">
      <circle fill="#FDECEB" cx={25} cy={25} r={25} />
      <g transform="translate(10 10)" filter="url(#exclamation-circle_svg__a)">
        <path stroke="#000" strokeWidth={1.5} strokeLinecap="round" d="M15.5 6v11" />
        <circle fill="#000" cx={15.5} cy={21.224} r={1.5} />
      </g>
    </g>
  </svg>
);

export default ExclamationCircleSVG;