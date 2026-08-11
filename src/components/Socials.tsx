import { useEffect, useState } from "react";

import { TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import type { IconComponent } from "@/types/IconComponent";
import TwitterIcon from "~icons/fa7-brands/twitter";
import DiscordIcon from "~icons/fa7-brands/discord";

interface Social {
    name: string;
    username: string;
    link?: string;
    icon: IconComponent;
}

const socials: Social[] = [
    {
        name: "Twitter",
        username: "whisp2424",
        link: "https://twitter.com/@whisp2424",
        icon: TwitterIcon,
    },
    {
        name: "Discord",
        username: "whisp2424",
        icon: DiscordIcon,
    },
];

const socialIconClasses =
    "size-9 opacity-80 transition ease-out hover:opacity-100";

export function Socials() {
    const [canCopy, setCanCopy] = useState(false);
    const [copiedSocial, setCopiedSocial] = useState<string | null>(null);

    useEffect(() => {
        setCanCopy(
            typeof navigator !== "undefined" && Boolean(navigator.clipboard),
        );
    }, []);

    const resetCopiedSocial = (open: boolean) => {
        if (!open) {
            setCopiedSocial(null);
        }
    };

    const copyUsername = (social: Social) => {
        if (!navigator.clipboard) {
            return;
        }

        navigator.clipboard.writeText(social.username).then(
            () => setCopiedSocial(social.name),
            (err) => {
                console.error("Failed to copy username: ", err);
            },
        );
    };

    return (
        <TooltipProvider
            side="bottom"
            align="center"
            onOpenChangeComplete={resetCopiedSocial}>
            <div className="flex gap-6">
                {socials.map((social) => {
                    if (social.link) {
                        return (
                            <TooltipTrigger
                                key={social.name}
                                content={social.name.toLowerCase()}>
                                <a
                                    href={social.link}
                                    target="_blank"
                                    rel="noopener noreferrer">
                                    <social.icon
                                        className={socialIconClasses}
                                    />
                                </a>
                            </TooltipTrigger>
                        );
                    }

                    const copied = copiedSocial === social.name;
                    const hint = canCopy ? "(click to copy)" : social.username;
                    const copyLabel = copied
                        ? "copied!"
                        : `${social.name.toLowerCase()} ${hint}`;

                    return (
                        <TooltipTrigger
                            key={social.name}
                            content={
                                copied ? (
                                    "copied!"
                                ) : (
                                    <span className="block text-center">
                                        {social.name.toLowerCase()}
                                        <span className="block text-sm opacity-80">
                                            {hint}
                                        </span>
                                    </span>
                                )
                            }
                            label={copyLabel}
                            closeOnClick={false}>
                            <button
                                type="button"
                                onClick={() => copyUsername(social)}>
                                <social.icon className={socialIconClasses} />
                            </button>
                        </TooltipTrigger>
                    );
                })}
            </div>
        </TooltipProvider>
    );
}
