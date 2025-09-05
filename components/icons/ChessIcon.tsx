import React from 'react';

export const ChessIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
        <path d="M2,2H8V4H6V6H8V8H6V10H8V12H6V14H8V16H6V18H8V20H6V22H2V2H4V4H2V6H4V8H2V10H4V12H2V14H4V16H2V18H4V20H2V2Z" />
        <path d="M10,2H14V4H12V6H14V8H12V10H14V12H12V14H14V16H12V18H14V20H10V2Z" />
        <path d="M16,2H22V4H20V6H22V8H20V10H22V12H20V14H22V16H20V18H22V20H18V22H16V20H18V18H16V16H18V14H16V12H18V10H16V8H18V6H16V4H18V2H16Z" />
    </svg>
);

// Fix: Add title prop for accessibility and to resolve type error.
// The `title` prop will render a <title> element inside the SVG.
interface IconProps extends React.SVGProps<SVGSVGElement> {
    title?: string;
}

export const WhitePawnIcon: React.FC<IconProps> = ({ title, ...props }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" {...props}>
        {title && <title>{title}</title>}
        <g fill="none" fillRule="evenodd" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.5 11.63V6M22.5 25s4.5-7.5 3-10.5c0 0-1.5-3-3-3-1.5 0-3 3-3 3 1.5 3 3 10.5 3 10.5" fill="#fff" />
            <path d="M22.5 25v10.5M12 35.5h21" fill="none" />
        </g>
    </svg>
);


export const BlackPawnIcon: React.FC<IconProps> = ({ title, ...props }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" {...props}>
        {title && <title>{title}</title>}
        <g fill="#000" fillRule="evenodd" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22.5 11.63V6M22.5 25s4.5-7.5 3-10.5c0 0-1.5-3-3-3-1.5 0-3 3-3 3 1.5 3 3 10.5 3 10.5z" />
            <path d="M22.5 25v10.5M12 35.5h21" fill="none" />
        </g>
    </svg>
);