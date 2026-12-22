import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, fileUrl, getErrorMessage, SERVER_BASE_URL } from "@/lib/api";

const missingImageSources = new Set();

export const ProtectedImage = ({ src, alt, className }) => {
    const [imageUrl, setImageUrl] = useState("");
    useEffect(() => {
        let active = true;
        let objectUrl;
        const load = async () => {
            if (!src) {
                setImageUrl("");
                return;
            }
            if (src.startsWith("/") && !src.startsWith("/uploads/")) {
                setImageUrl(src);
                return;
            }
            if (src.startsWith("blob:") || src.startsWith("data:") ||
                (/^https?:\/\//i.test(src) && !src.startsWith(`${SERVER_BASE_URL}/uploads/`))) {
                setImageUrl(src);
                return;
            }
            if (missingImageSources.has(src)) {
                setImageUrl("");
                return;
            }
            try {
                const response = await api.get(fileUrl(src), { responseType: "blob" });
                objectUrl = URL.createObjectURL(response.data);
                if (active) setImageUrl(objectUrl);
                else URL.revokeObjectURL(objectUrl);
            } catch (error) {
                if (active) {
                    setImageUrl("");
                    if (error.response?.status === 404) {
                        missingImageSources.add(src);
                    } else {
                        toast.error(getErrorMessage(error, "Unable to load image"));
                    }
                }
            }
        };
        load();
        return () => {
            active = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [src]);
    return imageUrl ? <img src={imageUrl} alt={alt} className={className}/> : null;
};
