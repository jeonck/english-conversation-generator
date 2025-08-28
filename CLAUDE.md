# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is the **English Conversation Generator** - a web application that generates realistic English conversations based on user-provided topic chunks/keywords. The app uses Google's Gemini API to create natural dialogues for language learning purposes.

## Technology Stack

- **HTML5**: Semantic markup structure
- **CSS3**: Modern styling with CSS Grid/Flexbox, CSS variables, responsive design
- **Vanilla JavaScript**: ES6+ features, modular architecture
- **Gemini API**: Google's generative AI for conversation generation
- **Local Storage**: Client-side data persistence

## Project Structure

```
/
├── index.html              # Main application page
├── styles/
│   ├── main.css           # Core styles, layout, variables
│   └── components.css     # Component-specific styles
├── scripts/
│   ├── utils.js           # Utility functions and helpers
│   ├── conversation-generator.js  # Gemini API integration
│   └── app.js             # Main application logic
└── CLAUDE.md              # This file
```

## Development Commands

This is a client-side only application. No build process is required.

**Local Development:**
- Open `index.html` directly in a web browser
- Use a local HTTP server for testing: `python -m http.server 8000` or `npx serve`
- For development with live reload: `npx live-server`

**Testing:**
- Manual testing through browser
- Test API integration with valid Gemini API key
- Test responsive design on different screen sizes

## Core Features

1. **API Key Management**: Secure local storage of Gemini API keys
2. **Conversation Generation**: Create conversations from topic chunks
3. **Multiple Conversation Types**: Casual, business, travel, restaurant, etc.
4. **Difficulty Levels**: Beginner, intermediate, advanced
5. **Conversation Length**: Short, medium, long options
6. **Translation Support**: Optional Korean translations
7. **Phonetics Guide**: Optional pronunciation guides
8. **History Management**: Save and manage conversation history
9. **Export/Copy**: Copy conversations to clipboard
10. **Responsive Design**: Mobile-friendly interface

## Architecture

### Component Structure
- **ConversationApp**: Main application controller
- **ConversationGenerator**: Gemini API integration and conversation logic
- **Utils**: Utility functions for DOM manipulation, storage, etc.

### Data Flow
1. User enters API key → stored in localStorage
2. User inputs topic chunks + selects settings
3. App sends request to Gemini API with formatted prompt
4. API response is parsed into conversation exchanges
5. Conversation is displayed and optionally saved to history

### Storage
- `english_conv_api_key`: Encrypted API key
- `english_conv_history`: Conversation history (max 50 items)
- `english_conv_settings`: User preferences
- `english_conv_stats`: Usage statistics

## API Integration

The app integrates with Google Gemini API:
- **Primary Model**: `gemini-1.5-flash` (fastest, most cost-effective)
- **Alternative Models**: `gemini-1.5-pro`, `gemini-1.0-pro` (fallback options)
- **Endpoint**: `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`
- **Authentication**: API key in query parameter
- **Request Format**: JSON with conversation prompt
- **Response Parsing**: Extracts dialogue exchanges from generated text

## Key Classes and Methods

### ConversationGenerator
- `init(apiKey)`: Initialize with API key
- `generateConversation(chunks, settings)`: Main generation method
- `testConnection()`: Validate API connectivity
- `buildPrompt()`: Create formatted prompt for AI
- `parseConversationResponse()`: Parse AI response into exchanges

### ConversationApp
- `init()`: Application initialization
- `generateConversation()`: Handle conversation generation flow
- `displayConversation()`: Render conversation in UI
- `saveConversation()`: Save to history
- `loadSettings()`: Load user preferences

### Utils
- Storage utilities: `setStorage()`, `getStorage()`
- DOM utilities: `$()`, `show()`, `hide()`
- String utilities: `truncate()`, `capitalize()`
- Clipboard utilities: `copyToClipboard()`

## Customization

### Adding New Conversation Types
Edit `conversationTypes` object in `conversation-generator.js`:
```javascript
newType: {
    name: 'Display Name',
    context: 'conversation context description',
    personas: ['Speaker 1', 'Speaker 2']
}
```

### Modifying AI Prompts
Update `buildPrompt()` method in `ConversationGenerator` class to adjust how prompts are constructed for the AI.

### Styling Changes
- Modify CSS variables in `:root` selector in `main.css`
- Component-specific styles in `components.css`
- Responsive breakpoints: 768px (tablet), 480px (mobile)

## Security Notes

- API keys are stored in localStorage (client-side only)
- No server-side components or external data transmission
- CORS restrictions apply to API calls
- Input sanitization for conversation display

## Browser Compatibility

- Modern browsers with ES6+ support
- Local Storage support required
- Fetch API support required
- CSS Grid and Flexbox support recommended

## Troubleshooting

**API Issues:**
- Verify API key format (starts with "AIza")
- Check API quotas and billing
- Ensure CORS is configured if serving from domain

**Storage Issues:**
- Check localStorage availability
- Clear storage if corrupted: `localStorage.clear()`

**Performance Issues:**
- Limit conversation history (currently max 50)
- API response caching could be added
- Consider pagination for large history lists