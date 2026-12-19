import { memo } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import type { TutoringSession } from "../types/tutoring";

interface SessionCardProps {
  session: TutoringSession;
  booked?: boolean;
  conflict?: boolean;
  favorite?: boolean;
  favoritePending?: boolean;
  onPress: () => void;
  onToggleFavorite?: () => void;
}

function SessionCard({
  session,
  booked = false,
  conflict = false,
  favorite = false,
  favoritePending = false,
  onPress,
  onToggleFavorite,
}: SessionCardProps) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.cardContent,
          pressed && styles.pressed,
        ]}
      >
        <View
          style={[
            styles.circle,
            { backgroundColor: session.color },
          ]}
        >
          <Text style={styles.initial}>
            {session.subject.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>
              {session.subject}
            </Text>

            {booked && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  Booked
                </Text>
              </View>
            )}

            {conflict && (
              <View style={styles.conflictBadge}>
                <Text style={styles.conflictBadgeText}>
                  Conflict
                </Text>
              </View>
            )}
          </View>

          <Text style={styles.schedule}>
            {session.category} · {session.day} ·{" "}
            {session.start_time}
          </Text>

          <Text
            style={styles.description}
            numberOfLines={2}
          >
            {session.description}
          </Text>
        </View>
      </Pressable>

      {onToggleFavorite && (
        <Pressable
          style={styles.favoriteButton}
          onPress={onToggleFavorite}
          disabled={favoritePending}
          accessibilityRole="button"
          accessibilityLabel={
            favorite
              ? "Remove from favorites"
              : "Add to favorites"
          }
          accessibilityState={{
            disabled: favoritePending,
            selected: favorite,
          }}
        >
          {favoritePending ? (
            <ActivityIndicator
              size="small"
              color="#BE185D"
            />
          ) : (
            <Text
              style={[
                styles.heart,
                favorite && styles.activeHeart,
              ]}
            >
              {favorite ? "♥" : "♡"}
            </Text>
          )}
        </Pressable>
      )}
    </View>
  );
}

export default memo(SessionCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    marginHorizontal: 16,
    marginVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FBCFE8",

    ...Platform.select({
      ios: {
        shadowColor: "#BE185D",
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.08,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
      default: {},
    }),
  },

  cardContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
  },

  pressed: {
    opacity: 0.7,
  },

  circle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  initial: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#FFFFFF",
  },

  content: {
    flex: 1,
  },

  titleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },

  title: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#831843",
  },

  schedule: {
    fontSize: 12,
    color: "#9D174D",
    marginTop: 4,
  },

  description: {
    fontSize: 12,
    color: "#555555",
    lineHeight: 18,
    marginTop: 6,
  },

  badge: {
    backgroundColor: "#FCE7F3",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },

  badgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#BE185D",
  },

  conflictBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#FBBF24",
  },

  conflictBadgeText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#92400E",
  },

  favoriteButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    marginRight: 6,
  },

  heart: {
    fontSize: 28,
    color: "#BE185D",
  },

  activeHeart: {
    color: "#EC4899",
  },
});