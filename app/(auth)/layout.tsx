import Image from "next/image";
import bgbanner from "@/public/banner.jpg";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
    return (
        <div
            className="min-h-screen flex items-center justify-center bg-cover bg-center"
        >
            <Image
                src={bgbanner}
                alt="Background Banner"
                className="absolute inset-0 w-full h-full object-cover"
                priority
            />

            {/* Semi-transparent overlay */}
            <div className="absolute inset-0 bg-black/45 backdrop-blur-xs" />

            {/* Card with higher z-index */}
            <div className="relative w-full max-w-md p-8 mx-10 bg-background/95 backdrop-blur-sm rounded-xl shadow-xl border border-border/50">
                {children}
            </div>
        </div>
    );
}