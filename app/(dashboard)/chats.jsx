
// themed components
import ThemedView from '../../components/ThemedView'
import ThemedText from '../../components/ThemedText'
import Spacer from '../../components/Spacer'

// temp for testing
import ThemedButton from '../../components/ThemedButton'
import { removeCacheAsync, wipeCacheAsync } from '../../lib/caching'

const Chats = () => {
  return (
    <ThemedView className="flex-1 items-center justify-center" safeArea>
      <ThemedText>Chats</ThemedText>

      <Spacer/>

      <ThemedButton
        label="Clear profilesData cache"
        onPress={() => removeCacheAsync("profilesData")}
      />

      <ThemedButton
        label="Clear groupsData cache"
        onPress={() => removeCacheAsync("groupsData")}
      />

      <ThemedButton
        label="Wipe cache"
        onPress={wipeCacheAsync}
      />
      
    </ThemedView>
  )
}

export default Chats
