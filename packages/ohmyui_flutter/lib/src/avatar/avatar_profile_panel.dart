// Copyright 2026 The OhMyOpenSource! Authors
//
// This Source Code Form is subject to the terms of the Mozilla Public
// License, v. 2.0. If a copy of the MPL was not distributed with this
// file, You can obtain one at https://mozilla.org/MPL/2.0/.
//
// SPDX-License-Identifier: MPL-2.0

// @file avatar_profile_panel.dart
// @description OhmyuiAvatarProfilePanel: the avatar of the current account that
// opens a panel with the account, the other accounts and the actions, next to
// it on the side that has room.

import 'dart:math' as math;

import 'package:flutter/semantics.dart';
import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';

import '../i18n/i18n.dart';
import '../i18n/interpolate.dart';
import '../i18n/messages.dart';
import '../icons/icons.dart';
import '../theme/theme.dart';
import '../tokens/colors.dart';
import '../tokens/tokens.dart';
import '../utils/css_paint.dart';
import '../utils/motion.dart';
import '../utils/overlay_fit.dart';
import '../utils/pressable.dart';
import 'avatar.dart';
import 'profile_account.dart';
import 'profile_panel_rows.dart';

/// Side of the avatar where the panel of an [OhmyuiAvatarProfilePanel] opens.
enum OhmyuiProfilePanelSide {
  /// Below the avatar.
  bottom,

  /// Above the avatar.
  top,

  /// Before the avatar: on the left where the text goes from left to right.
  start,

  /// After the avatar.
  end,
}

/// How the panel of an [OhmyuiAvatarProfilePanel] appears.
enum OhmyuiProfilePanelAnimation {
  /// It grows from the avatar.
  ios,

  /// It moves away from the avatar.
  gmail,

  /// It only fades in.
  fade,

  /// It grows a little from the avatar.
  scale,
}

/// Avatar that opens a panel with the accounts of the user and the actions.
///
/// The panel moves to the opposite side, or to another alignment, when it does
/// not fit in the screen. The current account is always next to the avatar. It
/// closes with a choice, a tap outside, Escape or the back button of Android,
/// and the arrows of the keyboard move between its rows.
///
/// The actions to add an account, to open the settings and to sign out are
/// there only with their callback.
///
/// ```dart
/// OhmyuiAvatarProfilePanel(
///   accounts: const <OhmyuiProfileAccount>[
///     OhmyuiProfileAccount(
///       id: 'ada',
///       name: 'Ada Lovelace',
///       email: 'ada@example.com',
///     ),
///   ],
///   onSettingsPressed: openSettings,
///   onLogoutPressed: signOut,
/// )
/// ```
class OhmyuiAvatarProfilePanel extends StatefulWidget {
  /// Creates an avatar with its panel.
  const OhmyuiAvatarProfilePanel({
    super.key,
    required this.accounts,
    this.actions = const <OhmyuiProfileAction>[],
    this.controller,
    this.side = OhmyuiProfilePanelSide.bottom,
    this.align = OhmyuiProfilePanelAlign.start,
    this.flip = true,
    this.contentAlign,
    this.animation = OhmyuiProfilePanelAnimation.ios,
    this.panelWidth = 300,
    this.onOpened,
    this.onClosed,
    this.onAccountSelected,
    this.onCurrentAccountPressed,
    this.onAddAccountPressed,
    this.onSettingsPressed,
    this.onLogoutPressed,
  });

  /// Accounts of the user. The current one opens the panel, and the panel lists
  /// the others.
  final List<OhmyuiProfileAccount> accounts;

  /// Actions between the one that adds an account and the settings.
  final List<OhmyuiProfileAction> actions;

  /// Opens and closes the panel from the application.
  final MenuController? controller;

  /// Side of the avatar where the panel opens.
  final OhmyuiProfilePanelSide side;

  /// Alignment of the panel with the avatar.
  final OhmyuiProfilePanelAlign align;

  /// Whether the panel takes another place when it does not fit in the screen.
  final bool flip;

  /// Alignment of the content of the panel. When null, toward the avatar.
  final OhmyuiProfilePanelAlign? contentAlign;

  /// How the panel appears.
  final OhmyuiProfilePanelAnimation animation;

  /// Width of the panel, less on a screen that is too narrow.
  final double panelWidth;

  /// Called when the panel opens.
  final VoidCallback? onOpened;

  /// Called when the panel closes.
  final VoidCallback? onClosed;

  /// Called with the account that the user chooses among the others.
  final ValueChanged<OhmyuiProfileAccount>? onAccountSelected;

  /// Called when the current account is pressed in the panel. When null, it is
  /// not a button.
  final VoidCallback? onCurrentAccountPressed;

  /// Called when the user adds an account. When null, the action is not there.
  final VoidCallback? onAddAccountPressed;

  /// Called when the user opens the settings. When null, the action is not
  /// there.
  final VoidCallback? onSettingsPressed;

  /// Called when the user signs out. When null, the action is not there.
  final VoidCallback? onLogoutPressed;

  @override
  State<OhmyuiAvatarProfilePanel> createState() =>
      _OhmyuiAvatarProfilePanelState();
}

/// Row that takes the focus when the panel opens.
enum _FirstFocus { panel, firstRow, lastRow }

class _OhmyuiAvatarProfilePanelState extends State<OhmyuiAvatarProfilePanel>
    with SingleTickerProviderStateMixin {
  static const double _offset = OhmyuiTokens.spacing2;

  final MenuController _ownMenu = MenuController();
  final FocusNode _trigger = FocusNode();
  final FocusScopeNode _panelNode = FocusScopeNode();
  final GlobalKey _panelKey = GlobalKey();

  late final AnimationController _animation = AnimationController(
    vsync: this,
    duration: OhmyuiTokens.transitionDurationNormal,
  );
  late final CurvedAnimation _progress = CurvedAnimation(
    parent: _animation,
    curve: OhmyuiTokens.transitionEasingEaseOut,
    reverseCurve: OhmyuiTokens.transitionEasingEaseOut.flipped,
  );

  /// Whether the panel is open, false while it disappears.
  bool _isOpen = false;

  /// Place of the panel, null until it is measured.
  OverlayFit? _fit;
  Rect _anchor = Rect.zero;
  Rect _screen = Rect.zero;
  _FirstFocus _firstFocus = _FirstFocus.panel;

  MenuController get _menu => widget.controller ?? _ownMenu;

  OhmyuiProfileAccount? get _current =>
      widget.accounts
          .where((OhmyuiProfileAccount account) => account.current)
          .firstOrNull ??
      widget.accounts.firstOrNull;

  /// Place that the application asks for.
  OverlayFit get _askedFit {
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    final OverlaySide side = switch (widget.side) {
      OhmyuiProfilePanelSide.bottom => OverlaySide.bottom,
      OhmyuiProfilePanelSide.top => OverlaySide.top,
      OhmyuiProfilePanelSide.start =>
        isLtr ? OverlaySide.left : OverlaySide.right,
      OhmyuiProfilePanelSide.end =>
        isLtr ? OverlaySide.right : OverlaySide.left,
    };
    final bool isMirrored = side.isVertical && !isLtr;
    return (
      side: side,
      align: switch (widget.align) {
        OhmyuiProfilePanelAlign.start =>
          isMirrored ? OverlayAlign.end : OverlayAlign.start,
        OhmyuiProfilePanelAlign.center => OverlayAlign.center,
        OhmyuiProfilePanelAlign.end =>
          isMirrored ? OverlayAlign.start : OverlayAlign.end,
      },
    );
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _animation.duration = reducesMotionOf(context)
        ? Duration.zero
        : OhmyuiTokens.transitionDurationNormal;
  }

  @override
  void dispose() {
    _progress.dispose();
    _animation.dispose();
    _trigger.dispose();
    _panelNode.dispose();
    super.dispose();
  }

  void _open(_FirstFocus firstFocus) {
    _firstFocus = firstFocus;
    _menu.open();
  }

  void _handleOpenRequested(Offset? position, VoidCallback showPanel) {
    // The panel is still there while it disappears.
    if (!_menu.isOpen) showPanel();
    if (_isOpen) return;
    setState(() => _isOpen = true);
    widget.onOpened?.call();
    // The size of the panel decides its place, and the place the order of the
    // rows: the panel is not visible until then.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted || !_isOpen) return;
      _place();
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && _isOpen) _takeFocus();
      });
    });
  }

  void _handleCloseRequested(VoidCallback hidePanel) {
    if (!_isOpen) return;
    setState(() => _isOpen = false);
    _firstFocus = _FirstFocus.panel;
    widget.onClosed?.call();
    _animation.reverse().whenComplete(hidePanel);
  }

  /// Chooses the place of the panel, and shows it.
  void _place() {
    if (_fit == null) {
      final RenderBox panel =
          _panelKey.currentContext!.findRenderObject()! as RenderBox;
      final OverlayFit asked = _askedFit;
      setState(() {
        _fit = widget.flip
            ? fitOverlay(
                anchor: _anchor,
                overlay: panel.size,
                screen: _screen,
                side: asked.side,
                align: asked.align,
                offset: _offset,
              )
            : asked;
      });
    }
    _animation.forward();
  }

  void _takeFocus() {
    switch (_firstFocus) {
      case _FirstFocus.panel:
        _panelNode.requestFocus();
      case _FirstFocus.firstRow:
        _focusEdge(isLast: false);
      case _FirstFocus.lastRow:
        _focusEdge(isLast: true);
    }
  }

  /// Gives the focus to the first or to the last row.
  void _focusEdge({required bool isLast}) {
    final FocusTraversalPolicy policy = FocusTraversalGroup.of(
      _panelNode.context!,
    );
    final FocusNode? row = isLast
        ? policy.findLastFocus(_panelNode, ignoreCurrentFocus: true)
        : policy.findFirstFocus(_panelNode, ignoreCurrentFocus: true);
    row?.requestFocus();
  }

  /// Closes the panel and gives the focus back to the avatar.
  void _leave() {
    if (_panelNode.hasFocus) _trigger.requestFocus();
    _menu.close();
  }

  /// Closes the panel, then does what the user chose: a dialog that it opens
  /// takes the focus after the avatar.
  VoidCallback _leaving(VoidCallback callback) => () {
    _leave();
    callback();
  };

  @override
  Widget build(BuildContext context) {
    final OhmyuiProfilePanelMessages texts = OhmyuiI18n.of(context)
        .profilePanel;
    return PopScope<Object?>(
      // The back gesture of Android closes the panel, not the page.
      canPop: !_isOpen,
      onPopInvokedWithResult: (bool didPop, Object? result) {
        if (!didPop) _leave();
      },
      // The avatar keeps its size also where the container asks to fill it.
      child: Align(
        alignment: AlignmentDirectional.centerStart,
        widthFactor: 1,
        heightFactor: 1,
        child: RawMenuAnchor(
          controller: _menu,
          childFocusNode: _trigger,
          onOpenRequested: _handleOpenRequested,
          onCloseRequested: _handleCloseRequested,
          onClose: () => _fit = null,
          overlayBuilder: (BuildContext context, RawMenuOverlayInfo info) =>
              _buildOverlay(context, info, texts),
          child: CallbackShortcuts(
            bindings: <ShortcutActivator, VoidCallback>{
              const SingleActivator(LogicalKeyboardKey.arrowDown): () =>
                  _open(_FirstFocus.firstRow),
              const SingleActivator(LogicalKeyboardKey.arrowUp): () =>
                  _open(_FirstFocus.lastRow),
            },
            child: _buildTrigger(texts),
          ),
        ),
      ),
    );
  }

  Widget _buildTrigger(OhmyuiProfilePanelMessages texts) {
    final OhmyuiProfileAccount? account = _current;
    return Pressable(
      label: account == null
          ? texts.label
          : interpolate(texts.trigger, <String, Object>{'name': account.name}),
      semantics: SemanticsProperties(button: true, expanded: _isOpen),
      focusNode: _trigger,
      onPressed: (Offset? position) =>
          _isOpen ? _menu.close() : _open(_FirstFocus.panel),
      builder: (BuildContext context, Set<WidgetState> states) => CustomPaint(
        painter: SurfacePainter(
          radius: OhmyuiTokens.radiusFull,
          ringColor: states.contains(WidgetState.focused)
              ? OhmyuiTheme.of(context).colors.primary.focus
              : null,
          ringOffset: 2,
        ),
        child: OhmyuiAvatar(
          image: account?.image,
          name: account?.name ?? '',
          variant: account?.variant ?? OhmyuiAvatarVariant.primary,
          showRing: account != null,
          ringSize: OhmyuiAvatarRingSize.lg,
          dotStatus: account?.presence ?? OhmyuiAvatarDotStatus.none,
        ),
      ),
    );
  }

  Widget _buildOverlay(
    BuildContext context,
    RawMenuOverlayInfo info,
    OhmyuiProfilePanelMessages texts,
  ) {
    _anchor = info.anchorRect;
    _screen = MediaQuery.paddingOf(context)
        .deflateRect(Offset.zero & info.overlaySize);
    final OverlayFit fit = _fit ?? _askedFit;
    return CustomSingleChildLayout(
      delegate: _PanelLayout(
        anchor: _anchor,
        screen: _screen,
        width: widget.panelWidth,
        offset: _offset,
        fit: fit,
        isMeasured: _fit != null,
      ),
      child: TapRegion(
        groupId: info.tapRegionGroupId,
        onTapOutside: (PointerDownEvent event) => _menu.close(),
        // A panel that disappears does not respond.
        child: IgnorePointer(
          ignoring: !_isOpen,
          child: ExcludeSemantics(
            excluding: !_isOpen,
            child: _animated(
              fit,
              CallbackShortcuts(
                bindings: <ShortcutActivator, VoidCallback>{
                  const SingleActivator(LogicalKeyboardKey.arrowDown):
                      _panelNode.nextFocus,
                  const SingleActivator(LogicalKeyboardKey.arrowUp):
                      _panelNode.previousFocus,
                  const SingleActivator(LogicalKeyboardKey.home): () =>
                      _focusEdge(isLast: false),
                  const SingleActivator(LogicalKeyboardKey.end): () =>
                      _focusEdge(isLast: true),
                  const SingleActivator(LogicalKeyboardKey.escape): _leave,
                },
                child: FocusScope(
                  node: _panelNode,
                  child: Semantics(
                    container: true,
                    explicitChildNodes: true,
                    scopesRoute: true,
                    namesRoute: true,
                    role: SemanticsRole.dialog,
                    label: texts.label,
                    child: _buildPanel(texts, fit),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  /// The panel while it appears and disappears.
  Widget _animated(OverlayFit fit, Widget panel) {
    double edgeOf(OverlayAlign align) => switch (align) {
      OverlayAlign.start => -1,
      OverlayAlign.center => 0,
      OverlayAlign.end => 1,
    };
    // From the avatar to the panel.
    final Offset direction = switch (fit.side) {
      OverlaySide.top => const Offset(0, -1),
      OverlaySide.bottom => const Offset(0, 1),
      OverlaySide.left => const Offset(-1, 0),
      OverlaySide.right => const Offset(1, 0),
    };
    final Alignment origin = fit.side.isVertical
        ? Alignment(edgeOf(fit.align), -direction.dy)
        : Alignment(-direction.dx, edgeOf(fit.align));
    final (double scale, double slide) = switch (widget.animation) {
      OhmyuiProfilePanelAnimation.ios => (0.75, 0),
      OhmyuiProfilePanelAnimation.gmail => (1, OhmyuiTokens.spacing3),
      OhmyuiProfilePanelAnimation.fade => (1, 0),
      OhmyuiProfilePanelAnimation.scale => (0.9, 0),
    };
    return FadeTransition(
      opacity: _progress,
      child: AnimatedBuilder(
        animation: _progress,
        builder: (BuildContext context, Widget? child) => Transform.translate(
          offset: direction * (-slide * (1 - _progress.value)),
          child: Transform.scale(
            alignment: origin,
            scale: scale + (1 - scale) * _progress.value,
            child: child,
          ),
        ),
        child: panel,
      ),
    );
  }

  Widget _buildPanel(OhmyuiProfilePanelMessages texts, OverlayFit fit) {
    final OhmyuiThemeData theme = OhmyuiTheme.of(context);
    final OhmyuiNeutralColors neutral = theme.colors.neutral;
    const double border = OhmyuiTokens.borderWidthXs;
    // A panel that grows upward starts from the bottom.
    final bool isReversed = fit.side.isVertical
        ? fit.side == OverlaySide.top
        : fit.align == OverlayAlign.end;
    List<Widget> ordered(List<Widget> children) =>
        isReversed ? children.reversed.toList() : children;

    final List<Widget> sections = ordered(
      _sections(texts, _contentAlignOf(fit), ordered),
    );
    return CustomPaint(
      key: _panelKey,
      painter: SurfacePainter(
        radius: OhmyuiTokens.radiusLg,
        color: theme.isDark ? neutral.shade100 : neutral.shade0,
        borderColor: theme.isDark ? neutral.shade300 : neutral.shade200,
        borderWidth: border,
        shadows: <BoxShadow>[
          for (final BoxShadow shadow in OhmyuiTokens.shadow2xl)
            theme.isDark
                ? shadow.copyWith(color: const Color.fromRGBO(0, 0, 0, 0.6))
                : shadow,
        ],
      ),
      child: Padding(
        padding: const EdgeInsets.all(border),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(OhmyuiTokens.radiusLg - border),
          child: SingleChildScrollView(
            primary: false,
            // The current account is next to the avatar.
            reverse: isReversed,
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: <Widget>[
                for (final (int index, Widget section) in sections.indexed) ...[
                  if (index > 0)
                    SizedBox(
                      height: OhmyuiTokens.borderWidthXs,
                      child: ColoredBox(
                        color: theme.isDark
                            ? neutral.shade200
                            : neutral.shade100,
                      ),
                    ),
                  section,
                ],
              ],
            ),
          ),
        ),
      ),
    );
  }

  /// Side of the panel where its content is: the one of the avatar by default.
  OhmyuiProfilePanelAlign _contentAlignOf(OverlayFit fit) {
    if (widget.contentAlign case final OhmyuiProfilePanelAlign align) {
      return align;
    }
    if (fit.align == OverlayAlign.center && fit.side.isVertical) {
      return OhmyuiProfilePanelAlign.center;
    }
    final bool isOnLeft = fit.side.isVertical
        ? fit.align == OverlayAlign.start
        : fit.side == OverlaySide.right;
    final bool isLtr = Directionality.of(context) == TextDirection.ltr;
    return isOnLeft == isLtr
        ? OhmyuiProfilePanelAlign.start
        : OhmyuiProfilePanelAlign.end;
  }

  /// The current account, the other accounts and the actions.
  List<Widget> _sections(
    OhmyuiProfilePanelMessages texts,
    OhmyuiProfilePanelAlign align,
    List<Widget> Function(List<Widget> rows) ordered,
  ) {
    final OhmyuiProfileAccount? current = _current;
    final bool isAtEnd = align == OhmyuiProfilePanelAlign.end;
    final List<OhmyuiProfileAccount> others = widget.accounts
        .where((OhmyuiProfileAccount account) => account != current)
        .toList();
    final VoidCallback? onCurrentAccountPressed =
        widget.onCurrentAccountPressed;
    final List<OhmyuiProfileAction> actions = <OhmyuiProfileAction>[
      if (widget.onAddAccountPressed != null)
        OhmyuiProfileAction(
          label: texts.addAccount,
          icon: const Icon(OhmyuiIcons.plus),
          onPressed: widget.onAddAccountPressed,
        ),
      ...widget.actions,
      if (widget.onSettingsPressed != null)
        OhmyuiProfileAction(
          label: texts.settings,
          icon: const Icon(OhmyuiIcons.settings),
          onPressed: widget.onSettingsPressed,
        ),
      if (widget.onLogoutPressed != null)
        OhmyuiProfileAction(
          label: texts.logout,
          icon: const Icon(OhmyuiIcons.logOut),
          danger: true,
          onPressed: widget.onLogoutPressed,
        ),
    ];

    return <Widget>[
      if (current != null)
        ProfilePanelRow(
          label: ProfilePanelAccount.labelOf(current, texts.current),
          padding: const EdgeInsets.fromLTRB(
            OhmyuiTokens.spacing4,
            OhmyuiTokens.spacing4,
            OhmyuiTokens.spacing4,
            OhmyuiTokens.spacing3,
          ),
          onPressed: onCurrentAccountPressed == null
              ? null
              : _leaving(onCurrentAccountPressed),
          child: ProfilePanelAccount(
            account: current,
            isCurrent: true,
            align: align,
          ),
        ),
      if (others.isNotEmpty)
        Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: <Widget>[
            ProfilePanelHeading(texts.otherAccounts, atEnd: isAtEnd),
            ...ordered(<Widget>[
              for (final OhmyuiProfileAccount account in others)
                ProfilePanelRow(
                  key: ValueKey<String>(account.id),
                  label: ProfilePanelAccount.labelOf(account, texts.switchTo),
                  padding: const EdgeInsets.symmetric(
                    vertical: OhmyuiTokens.spacing2,
                    horizontal: OhmyuiTokens.spacing4,
                  ),
                  onPressed: _leaving(
                    () => widget.onAccountSelected?.call(account),
                  ),
                  child: ProfilePanelAccount(
                    account: account,
                    isCurrent: false,
                    align: align,
                  ),
                ),
            ]),
          ],
        ),
      if (actions.isNotEmpty)
        Padding(
          padding: const EdgeInsets.symmetric(vertical: OhmyuiTokens.spacing1),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: ordered(<Widget>[
              for (final OhmyuiProfileAction action in actions)
                ProfilePanelRow(
                  label: action.label,
                  padding: const EdgeInsets.symmetric(
                    vertical: OhmyuiTokens.spacing2_5,
                    horizontal: OhmyuiTokens.spacing4,
                  ),
                  danger: action.danger,
                  disabled: action.onPressed == null,
                  onPressed: action.onPressed == null
                      ? null
                      : _leaving(action.onPressed!),
                  child: ProfilePanelActionContent(
                    action: action,
                    atEnd: isAtEnd,
                  ),
                ),
            ]),
          ),
        ),
    ];
  }
}

/// Puts the panel in its place. Where the panel is too high, its content
/// scrolls.
class _PanelLayout extends SingleChildLayoutDelegate {
  const _PanelLayout({
    required this.anchor,
    required this.screen,
    required this.width,
    required this.offset,
    required this.fit,
    required this.isMeasured,
  });

  /// Place of the avatar.
  final Rect anchor;

  /// Part of the screen that the device does not cover.
  final Rect screen;

  /// Width of the panel.
  final double width;

  /// Space between the avatar and the panel.
  final double offset;

  /// Place of the panel.
  final OverlayFit fit;

  /// Whether the [fit] comes from the size of the panel. Before, the panel
  /// takes all the height that it needs.
  final bool isMeasured;

  @override
  BoxConstraints getConstraintsForChild(BoxConstraints constraints) {
    final double panelWidth = math.max(
      0,
      math.min(width, constraints.maxWidth - 2 * OhmyuiTokens.spacing4),
    );
    final double room = fit.side.isVertical && isMeasured
        ? overlayRoom(
                anchor: anchor,
                screen: screen,
                side: fit.side,
                offset: offset,
              ) -
              OhmyuiTokens.spacing2
        : screen.height;
    return BoxConstraints(
      minWidth: panelWidth,
      maxWidth: panelWidth,
      maxHeight: math.max(0, room),
    );
  }

  @override
  Offset getPositionForChild(Size size, Size childSize) => overlayPosition(
    anchor: anchor,
    overlay: childSize,
    screen: screen,
    fit: fit,
    offset: offset,
  );

  @override
  bool shouldRelayout(_PanelLayout oldDelegate) =>
      anchor != oldDelegate.anchor ||
      screen != oldDelegate.screen ||
      width != oldDelegate.width ||
      offset != oldDelegate.offset ||
      fit != oldDelegate.fit ||
      isMeasured != oldDelegate.isMeasured;
}
