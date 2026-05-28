

export const notificationPresets = {
  bucketItemAdded(activityTitle: string, activityId: string) {
    return {
      type: "bucket.itemAdded",
      title: `${activityTitle} added to your bucket`,
      message: `You can find "${activityTitle}" in your bucket list.`,
      href: `/activity/${activityId}?from=bucket`,
    };
  },

  bookmarkedactivity(activityTitle: string, activityId: string) {
    return {
      type: "bookmark.added",
      title: `Bokmarkerade ${activityTitle}`,
      message: `Du bokmarkerade "${activityTitle}", du hittar den i din Bucket :).`,
      href: `/activity/${activityId}?from=bucket&tab=saved`,
    };
  },

  activityMatched(activityTitle: string, peopleCount: number, activityId: string) {
    return {
      type: "activity.matched",
      title: `Match! ${activityTitle}`,
      message: `${peopleCount} people are joining "${activityTitle}".`,
      href: `/activity/${activityId}?from=bucket`,
    };
  },

  activityJoined(activityTitle: string, joinerName: string, activityId: string) {
    return {
      type: "activity.joined",
      title: `${joinerName} joined ${activityTitle}`,
      message: `${joinerName} hopped on your activity.`,
      href: `/activity/${activityId}?from=bucket`,
    };
  },


  //CHAT


  chatRoomCreated(activityTitle: string, chatLink: string) {
    return {
      type: "chatroom.created",
      title: `Chatt öppen för ${activityTitle}!`,
      message: `Ni är tillräckligt många! Gå till chatten för att se aktiviteten!`,
      href: chatLink,
    };
  },

  chatMessage(activityTitle: string, roomId: string) {
    return {
      type: "chat.message",
      title: `Nytt meddelande i ${activityTitle}`,
      message: "",        
      href: `/chat/${roomId}`,
    };
  },

};

