import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import '../../styles/components/carousel/MobileBannerCarousel.scss';

const MobileBannerCarousel = ({ images, autoPlayInterval = 3000, showControls = true, showIndicators = true }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isHovered, setIsHovered] = useState(false);
    const timerRef = useRef(null);

    const goToNext = useCallback(() => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
    }, [images.length]);

    const goToPrev = useCallback(() => {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    }, [images.length]);

    // Auto-play timer
    useEffect(() => {
        if (autoPlayInterval && !isHovered && images.length > 1) {
            timerRef.current = setInterval(goToNext, autoPlayInterval);
        }
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [autoPlayInterval, isHovered, images.length, goToNext]);

    // Gérer le hover
    const handleMouseEnter = () => setIsHovered(true);
    const handleMouseLeave = () => setIsHovered(false);

    if (!images || images.length === 0) return null;

    return (
        <div
            className="mobile-banner-carousel"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <div className="carousel-container">
                <img
                    src={images[currentIndex]}
                    alt={`Bannière ${currentIndex + 1}`}
                    className="carousel-image"
                />
            </div>

            {showControls && images.length > 1 && (
                <>
                    <button className="carousel-control prev" onClick={goToPrev}>
                        <ChevronLeft size={24} />
                    </button>
                    <button className="carousel-control next" onClick={goToNext}>
                        <ChevronRight size={24} />
                    </button>
                </>
            )}

            {showIndicators && images.length > 1 && (
                <div className="carousel-indicators">
                    {images.map((_, idx) => (
                        <button
                            key={idx}
                            className={`indicator-dot ${idx === currentIndex ? 'active' : ''}`}
                            onClick={() => setCurrentIndex(idx)}
                            aria-label={`Aller à la bannière ${idx + 1}`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default MobileBannerCarousel;