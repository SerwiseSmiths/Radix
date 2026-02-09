import { View, Text, TouchableOpacity, GestureResponderEvent, StyleSheet } from 'react-native'
import React from 'react'

const BtnYellow = ({ onPress , text} : {onPress: (event: GestureResponderEvent) => void, text : string}) => {
  return (
      <TouchableOpacity
              style={styles.createBtn}
              onPress={onPress}
            >
              <Text style={styles.createBtnText}>{text}</Text>
            </TouchableOpacity>
      
  )
}

const styles = StyleSheet.create({
    createBtn: {
    backgroundColor: "#F1B800",
    width: "100%",
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 40,
    alignItems: "center",
  },

  createBtnText: {
    color: "#000",
    fontSize: 25,
    fontWeight: "600",
  },
})

export default BtnYellow