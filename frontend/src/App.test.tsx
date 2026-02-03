import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from '../App.jsx'

describe('App', () => {
  beforeEach(() => {
    render(<App />)
  })

  it('renders the main heading', () => {
    expect(screen.getByText('Visual Storyboard')).toBeInTheDocument()
  })

  it('renders the subtitle', () => {
    expect(
      screen.getByText('Transform your images with artistic AI-powered style transfer')
    ).toBeInTheDocument()
  })

  it('renders the ImageStyleTransfer component', () => {
    expect(screen.getByText(/Style Transfer Studio/i)).toBeInTheDocument()
  })
})
