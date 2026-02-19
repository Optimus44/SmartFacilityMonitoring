import { useSelector, useDispatch } from 'react-redux'
import { toggleTheme } from '../store/uiSlice'
import { lightTheme, darkTheme } from '../themes'

export const useTheme = () => {
  const isDarkMode = useSelector((state) => state.ui.isDarkMode)
  const dispatch = useDispatch()

  const theme = isDarkMode ? darkTheme : lightTheme

  const handleToggleTheme = () => {
    dispatch(toggleTheme())
  }

  return {
    theme,
    isDarkMode,
    toggleTheme: handleToggleTheme,
  }
}
