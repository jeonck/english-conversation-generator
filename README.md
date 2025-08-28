# English Conversation Generator

A web application that generates realistic English conversations based on user-provided topic chunks or keywords using Google's Gemini AI.

## Features

🗨️ **AI-Powered Conversations**: Generate natural English dialogues using Google Gemini API
📱 **Mobile Responsive**: Fully optimized for desktop, tablet, and mobile devices
🎯 **Multiple Scenarios**: Support for various conversation types (casual, business, travel, etc.)
📊 **Difficulty Levels**: Beginner, intermediate, and advanced English levels
🌐 **Translation Support**: Optional Korean translations for language learners
🔊 **Pronunciation Guide**: Optional phonetic guides for better pronunciation
📚 **Conversation History**: Save and manage your generated conversations
📋 **Easy Export**: Copy conversations to clipboard or save locally
🔒 **Secure**: API keys stored locally in your browser only
🌙 **Dark Mode**: Automatic dark mode support

## Demo

![English Conversation Generator](screenshot.png)

## Getting Started

### Prerequisites
- A Google Gemini API key (free at [Google AI Studio](https://makersuite.google.com/app/apikey))
- A modern web browser

### Installation

1. Clone the repository:
```bash
git clone https://github.com/your-username/english-conversation-generator.git
cd english-conversation-generator
```

2. Open `index.html` in your web browser, or serve it using a local HTTP server:
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx serve
npx live-server
```

3. Enter your Gemini API key when prompted
4. Start generating conversations!

## Usage

1. **Setup API Key**: Enter your Google Gemini API key on the first launch
2. **Enter Topic Chunks**: Type keywords, phrases, or topics you want to practice
3. **Select Settings**: Choose conversation type, difficulty level, and length
4. **Generate**: Click "Generate Conversation" to create your dialogue
5. **Save & Share**: Copy to clipboard or save to history

### Example Input
```
ordering food, payment, tip, restaurant
```

### Example Output
```
Customer: Hi, could I see the menu please?
Server: Of course! Here's our menu. Would you like to start with something to drink?
Customer: I'll have a coffee, please. What do you recommend for lunch?
Server: Our pasta special is very popular today. It comes with garlic bread.
Customer: That sounds perfect. I'll have that.
...
```

## Conversation Types

- **Casual Chat**: Friendly conversations between acquaintances
- **Business**: Professional workplace discussions
- **Travel**: Airport, hotel, and tourist interactions
- **Restaurant**: Customer and server dialogues
- **Shopping**: Store interactions and purchases
- **Job Interview**: Professional interview scenarios
- **Phone Call**: Telephone conversations
- **Medical**: Doctor's office interactions

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **API**: Google Gemini AI
- **Storage**: Local Storage (browser-based)
- **Styling**: CSS Grid, Flexbox, CSS Variables
- **Responsive**: Mobile-first design

## File Structure

```
/
├── index.html              # Main application page
├── styles/
│   ├── main.css           # Core styles and layout
│   └── components.css     # Component-specific styles
├── scripts/
│   ├── utils.js           # Utility functions
│   ├── conversation-generator.js  # Gemini API integration
│   └── app.js             # Main application logic
├── README.md              # This file
├── CLAUDE.md              # Development documentation
└── .gitignore             # Git ignore rules
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## API Usage

This application uses the Google Gemini API. You'll need to:

1. Get an API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
2. The app automatically tries multiple models: `gemini-1.5-flash`, `gemini-1.5-pro`, `gemini-1.0-pro`
3. API keys are stored locally and never transmitted to third parties

## Browser Compatibility

- Chrome 60+
- Firefox 60+
- Safari 12+
- Edge 79+

Requires ES6+ support and modern CSS features.

## Troubleshooting

### Common Issues

**CORS Error**: Use a local HTTP server instead of opening the file directly
```bash
python -m http.server 8000
```

**API Key Issues**: Ensure your key starts with "AIza" and has proper permissions

**403 Forbidden**: Check your Google Cloud billing and API quotas

**Rate Limiting**: Wait before making additional requests or upgrade your plan

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Google Gemini AI for conversation generation
- Inspired by language learning needs
- Built for English language learners

## Support

If you find this project helpful, please give it a ⭐ on GitHub!

For issues and feature requests, please use the [GitHub Issues](https://github.com/your-username/english-conversation-generator/issues) page.