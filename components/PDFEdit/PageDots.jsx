import React, { useMemo } from "react";
import { View, Text } from "react-native";

const PageDots = ({ currentPage, totalPages, theme = {} }) => {
    const safeCurrentPage = Math.min(currentPage, totalPages || 1);

    const dots = useMemo(() => {
        const items = [];
        const total = Math.max(totalPages, 1);
        // Limit dots to avoid overflow if many pages
        const maxDots = 20;
        let start = 1;
        let end = total;

        if (total > maxDots) {
            const half = Math.floor(maxDots / 2);
            start = Math.max(1, safeCurrentPage - half);
            end = Math.min(total, start + maxDots - 1);

            // Adjust start if end hit limit
            if (end === total) {
                start = Math.max(1, end - maxDots + 1);
            }
        }

        for (let i = start; i <= end; i++) {
            const active = i === safeCurrentPage;
            items.push(
                <View
                    key={i}
                    className={`h-2 rounded-full ${active ? "bg-blue-600 w-6" : "bg-gray-300 w-2"
                        }`}
                />
            );
        }
        return items;
    }, [safeCurrentPage, totalPages]);

    return (
        <View className="px-6 mt-4">
            <View className="flex-row items-center justify-center gap-2">
                {dots}
            </View>
            <Text className="text-center mt-2" style={{ color: theme.subtext }}>
                {safeCurrentPage} of {totalPages}
            </Text>
        </View>
    );
};

export default PageDots;
