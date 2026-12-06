with open('src/pages/conversations/Chat.tsx', 'r') as f:
    content = f.read()

# Fix the messages.map to add semicolon after return
old = """            {messages.map((msg) => {
              const isOwn = msg.senderId === profile?.id;
              const sender = conversation.participants.find(p => p.userId === msg.senderId);
              return (
                <div key={msg.id} className={cn('flex gap-3', isOwn ? 'flex-row-reverse' : '')}>
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={sender?.avatar} />
                    <AvatarFallback name={sender?.name || 'U'} />
                  </Avatar>
                  <div className={cn('max-w-[70%]', isOwn ? 'text-right' : '')}>
                    {!isOwn && (
                      <p className="text-body-xs text-muted-foreground mb-1">{sender?.name}</p>
                    )}
                    <div className={cn('inline-block px-4 py-2 rounded-2xl', isOwn ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none')}>
                      {msg.type === 'file' && msg.attachments.length > 0 ? (
                        <div className="space-y-2">
                          {msg.attachments.map((att, idx) => (
                            <div key={idx} className="flex items-center gap-2 p-2 bg-background rounded-lg border">
                              <FileText className="h-5 w-5 text-muted-foreground" />
                              <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex-1 truncate">
                                {msg.content || `Arquivo ${idx + 1}`}
                              </a>
                              <Button variant="ghost" size="icon" onClick={() => window.open(att.url, '_blank')}>
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-body">{msg.content}</p>
                      )}
                    </div>
                    <p className={cn('text-body-xs text-muted-foreground mt-1', isOwn ? 'text-right' : '')}>
                      {formatRelativeTime(msg.createdAt)}
                      {isOwn && msg.readBy.length > 1 && <Check className="h-3 w-3 inline ml-1 text-primary" />}
                    </p>
                  </div>
                </div>
              )
            })}"""

new = """            {messages.map((msg) => {
              const isOwn = msg.senderId === profile?.id;
              const sender = conversation.participants.find(p => p.userId === msg.senderId);
              return (
                <div key={msg.id} className={cn('flex gap-3', isOwn ? 'flex-row-reverse' : '')}>
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarImage src={sender?.avatar} />
                    <AvatarFallback name={sender?.name || 'U'} />
                  </Avatar>
                  <div className={cn('max-w-[70%]', isOwn ? 'text-right' : '')}>
                    {!isOwn && (
                      <p className="text-body-xs text-muted-foreground mb-1">{sender?.name}</p>
                    )}
                    <div className={cn('inline-block px-4 py-2 rounded-2xl', isOwn ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none')}>
                      {msg.type === 'file' && msg.attachments.length > 0 ? (
                        <div className="space-y-2">
                          {msg.attachments.map((att, idx) => (
                            <div key={idx} className="flex items-center gap-2 p-2 bg-background rounded-lg border">
                              <FileText className="h-5 w-5 text-muted-foreground" />
                              <a href={att.url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex-1 truncate">
                                {msg.content || `Arquivo ${idx + 1}`}
                              </a>
                              <Button variant="ghost" size="icon" onClick={() => window.open(att.url, '_blank')}>
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-body">{msg.content}</p>
                      )}
                    </div>
                    <p className={cn('text-body-xs text-muted-foreground mt-1', isOwn ? 'text-right' : '')}>
                      {formatRelativeTime(msg.createdAt)}
                      {isOwn && msg.readBy.length > 1 && <Check className="h-3 w-3 inline ml-1 text-primary" />}
                    </p>
                  </div>
                </div>
              );
            })}"""

if old in content:
    content = content.replace(old, new)
    with open('src/pages/conversations/Chat.tsx', 'w') as f:
        f.write(content)
    print('Fixed: added semicolon after return')
else:
    print('Pattern not found')