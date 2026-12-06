import { useLocalSearchParams, useFocusEffect } from 'expo-router'
import useAddMembers from '../../../hooks/useAddMembers'
import useMessaging from '../../../hooks/useMessaging'
import { useProfile } from '../../../hooks/useProfile'
import { useCallback } from 'react'

import Ionicons from '@react-native-vector-icons/ionicons'
import { Colors } from '../../../constants/Colors'
import { useColorScheme } from 'nativewind'
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native'

// themed components
import ThemedText from '../../../components/ThemedText'
import ThemedView from '../../../components/ThemedView'
import Spacer from '../../../components/Spacer'
import LoadingScreen from '../../../components/screen-wrappers/LoadingScreen'
import AddMembersModal from '../../../components/modals/AddMembersModal'
import Avatar from '../../../components/Avatar'
import MessageComposer from '../../../components/conversations/MessageComposer'
import MessageFeed from '../../../components/conversations/MessageFeed'

const GroupWithId = () => {
  /** @type {{ id: string }} */
  const { id: groupId } = useLocalSearchParams()
  const { groupsData, refreshGroupsData, handleProfilesData } = useProfile()

  const addMembers = useAddMembers(groupId, refreshGroupsData, groupsData[groupId].members)
  const messaging = useMessaging(groupId)

  const { colorScheme } = useColorScheme()
  const theme = Colors[colorScheme ?? "light"]

  // Runs function every time screen comes to focus.
  useFocusEffect(
    useCallback(() => {
      console.log("\x1b[36m" + "-> from groups [id]:\t" + "\x1b[0m", groupId)
      refreshGroupsData([groupId])
      messaging.refreshMessages()
      handleProfilesData(groupsData[groupId].members)
    }, [])
  )

  // loading screen if data not yet loaded, needs better error handling
  if(groupsData == null || groupsData[groupId] == null) return <LoadingScreen/>

  return (
    <ThemedView className="flex-1" safeArea>
    <KeyboardAvoidingView
      className="flex-1 items-center justify-start"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >

      <View className="
        flex-row justify-center items-center w-full gap-2
        border-b border-lightText dark:border-darkText pb-2 pt-2 bg-lightSurface dark:bg-darkSurface
      ">
        <Avatar
          username={groupsData[groupId].name}
          size={40}
          imageUrl={groupsData[groupId]?.avatar}
        />
        <ThemedText variant="large">{groupsData[groupId].name}</ThemedText>
        <Spacer className="w-[48%]"/>
        <Pressable
          className="active:opacity-60"
          onPress={() => addMembers.setVisible(true)}
        >
          <Ionicons
            name="person-add-sharp"
            color={theme.icon}
            size={30}
          />
        </Pressable>
      </View>

      <MessageFeed
        messages={messaging.messages}
      />

      <MessageComposer
        message={messaging.messageDraft}
        setMessage={messaging.setMessageDraft}
        onSendMessage={messaging.handleSendMessage}
      />

      <AddMembersModal
        visible={addMembers.visible}
        targetUsername={addMembers.targetUsername}
        setTargetUsername={addMembers.setTargetUsername}
        foundMembers={addMembers.foundMembers}
        onSearch={addMembers.handleSearch}
        membersToAdd={addMembers.membersToAdd}
        onSelectMember={addMembers.handleSelectMember}
        onSubmit={addMembers.handleSubmit}
        onClose={addMembers.reset}
      />
    </KeyboardAvoidingView>
    </ThemedView>
  )
}

export default GroupWithId
