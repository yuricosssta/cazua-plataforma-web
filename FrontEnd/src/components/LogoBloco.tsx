// FrontEnd/src/components/LogoBloco.tsx
"use client";

import Image from 'next/image';
import Link from 'next/link';

interface LogoBlocoProps {
  href?: string;
}

export default function LogoBloco({ href = "/dashboard" }: LogoBlocoProps) {
    return (
        <div>
            <Link
                href={href}
                className="group inline-flex items-center min-h-[44px] rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
                {/* Bloco do Logo */}
                <div className="flex items-center gap-3">
                    
                    {/* Imagem do Logo */}
                    <div className="relative w-11 h-11 rounded-full overflow-hidden shadow-sm">
                        <Image
                            src="/logo-cazua.png"
                            alt=""
                            fill
                            sizes="44px"
                            className="object-cover"
                            priority
                        />
                    </div>

                    {/* Texto do Logo */}
                    <div className="font-bold text-xl tracking-tighter text-foreground leading-none group-hover:text-primary transition-colors duration-300">
                        cazuá
                        <span className="text-muted-foreground font-normal">.tech</span>
                    </div>
                </div>
            </Link>
        </div>
    );
};