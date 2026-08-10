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
    return (
        <div className="flex gap-6">
            {socials.map((social) => {
                const hasLink = !!social.link;

                const copyUsername = () => {
                    navigator.clipboard
                        .writeText(social.username)
                        .catch((err) => {
                            console.error("Failed to copy username: ", err);
                        });
                };

                if (hasLink) {
                    return (
                        <a href={social.link} target="_blank">
                            <social.icon className={socialIconClasses} />
                        </a>
                    );
                } else {
                    return (
                        <button onClick={copyUsername}>
                            <social.icon className={socialIconClasses} />
                        </button>
                    );
                }
            })}
        </div>
    );
}
