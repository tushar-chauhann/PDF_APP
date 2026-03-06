import React, { forwardRef } from "react";
import { View } from "react-native";
import DraggableSignature from "../DraggableSignature";

const HiddenStampGenerator = forwardRef(({ pendingStamp, onLayout }, ref) => {
    if (!pendingStamp) return null;

    return (
        <View
            style={{
                position: "absolute",
                left: 0,
                top: 0,
                zIndex: -10, // Hidden behind main content
                opacity: 0.01, // Keep non-zero opacity so it renders
            }}
            pointerEvents="none"
            collapsable={false}
        >
            <View
                ref={ref}
                style={{
                    alignSelf: "flex-start",
                    // width: 500, // Removed to fix alignment/whitespace
                    // height: 300, // Removed to fix alignment/whitespace
                    backgroundColor: "transparent",
                }}
                collapsable={false}
                onLayout={onLayout}
            >
                <DraggableSignature
                    signature={{
                        id: "generator",
                        signature: pendingStamp.data,
                        scale: 1,
                    }}
                    isSelected={false}
                    hideControls={true}
                    isStatic={true}
                />
            </View>
        </View>
    );
});

export default HiddenStampGenerator;
