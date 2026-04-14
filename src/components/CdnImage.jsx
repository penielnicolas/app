import { appConfigs } from '../config';

export default function CdnImage({ app, src, alt, ...props }) {
    return (
        <img
            src={`${appConfigs[app].cdnUrl}${src}`}
            alt={alt}
            loading="lazy" // Lazy loading automatique
            {...props}
        />
    );
};
