export const groupChats = (chats) => {
  const groups = {
    Today: [],
    Yesterday: [],
    "Previous 7 Days": [],
    Older: [],
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const previousWeek = new Date(today);
  previousWeek.setDate(previousWeek.getDate() - 7);

  chats.forEach((chat) => {
    const chatDate = new Date(
      chat.updatedAt || chat.createdAt
    );

    if (chatDate >= today) {
      groups.Today.push(chat);

    } else if (chatDate >= yesterday) {
      groups.Yesterday.push(chat);

    } else if (chatDate >= previousWeek) {
      groups["Previous 7 Days"].push(chat);

    } else {
      groups.Older.push(chat);
    }
  });

  return groups;
};