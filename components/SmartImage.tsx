"use client"

import { useState } from "react"

export default function SmartImage({
    src,
    alt,
    className,
}: {
    src: string
    alt: string
    className?: string
}) {
    const [loaded, setLoaded] = useState(false)

    return (
        <div className={`relative overflow-hidden rounded ${className ? "w-full h-full" : "w-full h-40"}`}>
            {/* Skeleton */}
            {!loaded && (
                <div className="absolute inset-0 animate-pulse bg-gray-200 dark:bg-gray-700" />
            )}

            <img
                src={`${src}?v=${Date.now()}`} // cache busting
                alt={alt}
                loading="lazy"
                onLoad={() => setLoaded(true)}
                className={`${className || "w-full h-40 object-cover"} transition duration-500 ${loaded ? "opacity-100 scale-100" : "opacity-0 scale-105"
                    }`}
            />
        </div>
    )
}