
'use client';

import { Home, MessageSquare, PlusSquare, Users, User } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
  } from '@/components/ui/sidebar';

const mobileNavItems = [
    { href: '/home', icon: Home, label: 'Home' },
    { href: '/chats', icon: MessageSquare, label: 'Chats' },
    { href: '/upload', icon: PlusSquare, label: 'Upload' },
    { href: '/friends', icon: Users, label: 'Friends' },
    { href: '/profile', icon: User, label: 'Profile' }
];

export function MobileNav() {
    const pathname = usePathname();

    return (
        <div
            className="md:hidden fixed bottom-0 left-0 right-0 z-50 h-16 border-t bg-background"
            data-sidebar="sidebar"
            data-mobile="true"
        >
            <SidebarMenu>
              {mobileNavItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <Link href={item.href} passHref>
                    <SidebarMenuButton
                      asChild
                      isActive={pathname.startsWith(item.href)}
                      variant="ghost"
                    >
                      <div>
                        <item.icon />
                        <span className="text-xs">{item.label}</span>
                      </div>
                    </SidebarMenuButton>
                  </Link>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
        </div>
    );
}
