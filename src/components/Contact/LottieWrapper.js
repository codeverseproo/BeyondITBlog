"use client";

import dynamic from "next/dynamic";

const LottieAnimation = dynamic(() => import("./LottieAnimation"), {
    ssr: false,
    loading: () => <div className="w-full h-full bg-gray-200 animate-pulse rounded-lg" />,
});

const LottieWrapper = (props) => {
    return <LottieAnimation {...props} />;
};

export default LottieWrapper;
