export default function TypingIndicator() {
  return (
    <div className="flex items-start space-x-3 animate-fade-in">
      <div className="w-8 h-8 rounded-full flex-shrink-0 shadow-sm border border-orange-300 overflow-hidden bg-orange-100 cursor-pointer hover:scale-110 transition-transform duration-200" onClick={() => window.location.reload()}>
        <img 
          src="/monk.png" 
          alt="Monk thinking..." 
          className="w-full h-full object-cover cursor-pointer"
          title="คลิกเพื่อกลับหน้าแรก"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            target.parentElement!.innerHTML = `
              <div class="w-full h-full flex items-center justify-center bg-orange-100 cursor-pointer hover:scale-110 transition-transform" onclick="window.location.reload()" title="คลิกเพื่อกลับหน้าแรก">
                <span class="text-orange-600 text-lg animate-pulse">🙏</span>
              </div>
            `;
          }}
        />
      </div>
      <div className="flex-1">
        <div className="bg-gray-50 rounded-2xl rounded-tl-sm p-3 shadow-sm border border-gray-200">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-yellow-600 rounded-full animate-typing"></div>
            <div className="w-2 h-2 bg-yellow-600 rounded-full animate-typing" style={{animationDelay: '0.2s'}}></div>
            <div className="w-2 h-2 bg-yellow-600 rounded-full animate-typing" style={{animationDelay: '0.4s'}}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
